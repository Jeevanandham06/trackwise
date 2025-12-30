import React, { useEffect, useState, forwardRef, useImperativeHandle, useMemo, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, ZoomControl, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getTileUrl } from '../utils/mapUtils';
import './MapComponent.css';

// Fix for Leaflet default icons - moved outside component
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// Separate component to handle map events
const MapEventsHandler = ({ onMapClick, onMapReady }) => {
  const map = useMapEvents({
    click: (e) => {
      if (onMapClick) onMapClick(e);
    },
  });

  useEffect(() => {
    if (onMapReady) {
      // Use setTimeout to ensure map is fully initialized
      setTimeout(() => {
        onMapReady(map);
      }, 0);
    }
  }, [map, onMapReady]);

  return null;
};

// Forward ref to allow parent components to control the map
const MapComponent = forwardRef(({ 
  vehicles = [], 
  selectedVehicle = null,
  onVehicleSelect,
  height = '500px',
  showControls = true,
  routePath = [], // For showing historical routes
  showRoute = false, // Toggle route display
  center, // Allow external control of center
  zoom = 12, // Allow external control of zoom
  onMapReady, // optional callback when the underlying Leaflet map is ready
  onMapClick,
  fitBoundsPadding = [50, 50],
  maxZoom = 18,
  minZoom = 3,
  tileLayerUrl = 'standard',
  className = '',
  interactive = true,
}, ref) => {
  const [mapInstance, setMapInstance] = useState(null);
  const [tileLoadErrors, setTileLoadErrors] = useState(0);
  const [mapLayers] = useState({
    showTraffic: false,
    showHeatmap: false,
    showRoutes: false,
    showSatellite: false
  });
  
  // Calculate default center and zoom
  const defaultCenter = useMemo(() => {
    if (center) return center;
    if (vehicles.length > 0 && vehicles[0]?.currentLocation) {
      return [vehicles[0].currentLocation.lat, vehicles[0].currentLocation.lng];
    }
    return [28.6139, 77.2090]; // Default to Delhi
  }, [center, vehicles]);

  const defaultZoom = useMemo(() => {
    return zoom;
  }, [zoom]);

  // Expose map methods to parent via ref
  useImperativeHandle(ref, () => ({
    // Method to set view (center and zoom)
    setView: (latLng, zoomLevel) => {
      if (mapInstance) {
        if (mapInstance.whenReady) {
          mapInstance.whenReady(() => mapInstance.setView(latLng, zoomLevel));
        } else {
          mapInstance.setView(latLng, zoomLevel);
        }
      }
    },
    // Method to fit bounds
    fitBounds: (bounds, options = { padding: fitBoundsPadding }) => {
      if (mapInstance) {
        mapInstance.fitBounds(bounds, options);
      }
    },
    // Method to get current map instance
    getMap: () => mapInstance,
    // Method to zoom in
    zoomIn: () => {
      if (mapInstance) {
        mapInstance.zoomIn();
      }
    },
    // Method to zoom out
    zoomOut: () => {
      if (mapInstance) {
        mapInstance.zoomOut();
      }
    },
    // Fit map to all vehicles
    fitToVehicles: (options = { padding: fitBoundsPadding }) => {
      if (!mapInstance || !vehicles || vehicles.length === 0) return;
      const bounds = L.latLngBounds();
      vehicles.forEach(vehicle => {
        if (vehicle.currentLocation) {
          bounds.extend([vehicle.currentLocation.lat, vehicle.currentLocation.lng]);
        }
      });
      if (bounds.isValid()) {
        mapInstance.fitBounds(bounds, options);
      }
    },
    // Fit map to route path
    fitToRoute: (options = { padding: fitBoundsPadding }) => {
      if (!mapInstance || !routePath || routePath.length === 0) return;
      const bounds = L.latLngBounds(routePath);
      if (bounds.isValid()) {
        mapInstance.fitBounds(bounds, options);
      }
    },
    // Get current center
    getCenter: () => mapInstance ? mapInstance.getCenter() : null,
    // Get current zoom
    getZoom: () => mapInstance ? mapInstance.getZoom() : null,
  }));
  
  // Fit to vehicles when they change (if no explicit center provided)
  useEffect(() => {
    if (mapInstance && vehicles.length > 0 && !center) {
      const bounds = L.latLngBounds();
      vehicles.forEach(vehicle => {
        if (vehicle.currentLocation) {
          bounds.extend([vehicle.currentLocation.lat, vehicle.currentLocation.lng]);
        }
      });
      
      if (bounds.isValid()) {
        mapInstance.fitBounds(bounds, { padding: fitBoundsPadding });
      }
    }
  }, [mapInstance, vehicles, center, fitBoundsPadding]);
  
  // Center map when center prop changes
  useEffect(() => {
    if (mapInstance && center) {
      mapInstance.setView(center, zoom);
    }
  }, [mapInstance, center, zoom]);
  
  // Invalidate map size when dimensions change
  useEffect(() => {
    if (!mapInstance) return;
    
    const handleResize = () => {
      try {
        mapInstance.invalidateSize({ animate: false });
      } catch (err) {
        console.warn('Map resize error:', err);
      }
    };
    
    // Use ResizeObserver if available for better performance
    let resizeObserver;
    if (typeof ResizeObserver !== 'undefined') {
      const mapContainer = mapInstance.getContainer();
      resizeObserver = new ResizeObserver(() => {
        handleResize();
      });
      resizeObserver.observe(mapContainer);
    } else {
      // Fallback to window resize
      window.addEventListener('resize', handleResize);
    }
    
    // Initial invalidate after a short delay
    const timer = setTimeout(handleResize, 100);
    
    return () => {
      clearTimeout(timer);
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else {
        window.removeEventListener('resize', handleResize);
      }
    };
  }, [mapInstance]);
  
  // Calculate route distance memoized
  const routeDistance = useMemo(() => {
    if (routePath.length < 2) return 0;
    
    let totalDistance = 0;
    for (let i = 1; i < routePath.length; i++) {
      const [lat1, lng1] = routePath[i - 1];
      const [lat2, lng2] = routePath[i];
      totalDistance += calculateDistance(lat1, lng1, lat2, lng2);
    }
    
    return totalDistance;
  }, [routePath]);
  
  // Create vehicle icons memoized
  const vehicleIcons = useMemo(() => {
    const icons = {};
    vehicles.forEach(vehicle => {
      if (vehicle.currentLocation) {
        icons[vehicle.id] = createVehicleIcon(vehicle.type, vehicle.status);
      }
    });
    return icons;
  }, [vehicles]);
  
  // Handle tile errors
  const handleTileError = useCallback((err) => {
    console.warn('Tile load error:', err);
    setTileLoadErrors(prev => prev + 1);
    
    // Reset error count after 10 seconds
    setTimeout(() => {
      setTileLoadErrors(prev => Math.max(0, prev - 1));
    }, 10000);
  }, []);
  
  // Reset view handler
  const handleResetView = useCallback(() => {
    if (mapInstance) {
      mapInstance.setView(defaultCenter, defaultZoom);
    }
  }, [mapInstance, defaultCenter, defaultZoom]);
  
  // Fit to route handler
  const handleFitToRoute = useCallback(() => {
    if (mapInstance && routePath.length > 0) {
      const bounds = L.latLngBounds(routePath);
      mapInstance.fitBounds(bounds, { padding: fitBoundsPadding });
    }
  }, [mapInstance, routePath, fitBoundsPadding]);
  
  // Vehicle click handler
  const handleVehicleClick = useCallback((vehicle) => {
    if (onVehicleSelect) {
      onVehicleSelect(vehicle);
      
      // Optional: Center map on selected vehicle
      if (mapInstance && vehicle.currentLocation) {
        mapInstance.setView([
          vehicle.currentLocation.lat,
          vehicle.currentLocation.lng
        ], 14);
      }
    }
  }, [onVehicleSelect, mapInstance]);
  
  return (
    <div 
      className={`map-container ${vehicles.length === 0 ? 'empty' : ''} ${className}`}
      style={{ height }}
    >
      {vehicles.length === 0 ? (
        <div className="no-vehicles-message">
          <h3>No Vehicles Available</h3>
          <p>Add vehicles to see them on the map</p>
        </div>
      ) : (
        <>
          <MapContainer
            center={defaultCenter}
            zoom={defaultZoom}
            style={{ height: '100%', width: '100%' }}
            whenCreated={setMapInstance}
            zoomControl={false}
            scrollWheelZoom={interactive}
            dragging={interactive}
            touchZoom={interactive}
            doubleClickZoom={interactive}
            boxZoom={interactive}
            keyboard={interactive}
            maxZoom={maxZoom}
            minZoom={minZoom}
            bounceAtZoomLimits={true}
          >
            <MapEventsHandler 
              onMapClick={onMapClick}
              onMapReady={onMapReady}
            />
            
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url={getTileUrl(tileLayerUrl)}
              eventHandlers={{
                tileerror: handleTileError,
              }}
            />
            
            {tileLoadErrors > 0 && (
              <div className="tile-error-indicator">
                ⚠️ {tileLoadErrors} tile error{tileLoadErrors !== 1 ? 's' : ''}
              </div>
            )}
            
            {/* Optional: Add satellite layer toggle */}
            {mapLayers.showSatellite && (
              <TileLayer
                url={getTileUrl('satellite')}
                opacity={0.5}
              />
            )}
            
            {/* Historical Route Path */}
            {showRoute && routePath && routePath.length > 1 && (
              <Polyline
                positions={routePath}
                pathOptions={{
                  color: '#3B82F6',
                  weight: 4,
                  opacity: 0.7,
                  dashArray: '10, 10',
                  lineCap: 'round',
                  lineJoin: 'round',
                }}
              />
            )}
            
            {/* Vehicle markers */}
            {vehicles.map(vehicle => {
              if (!vehicle.currentLocation) return null;
              
              const isSelected = selectedVehicle && selectedVehicle.id === vehicle.id;
              
              return (
                <Marker
                  key={`vehicle-${vehicle.id}`}
                  position={[vehicle.currentLocation.lat, vehicle.currentLocation.lng]}
                  icon={vehicleIcons[vehicle.id] || createVehicleIcon(vehicle.type, vehicle.status)}
                  eventHandlers={{
                    click: () => handleVehicleClick(vehicle),
                  }}
                  zIndexOffset={isSelected ? 1000 : 0}
                >
                  <Popup>
                    <div className="vehicle-popup">
                      <h4>
                        {vehicle.name}
                        <span className={`status-badge ${vehicle.status}`}>
                          {vehicle.status}
                        </span>
                      </h4>
                      <div className="vehicle-details">
                        <p><strong>Driver:</strong> {vehicle.driver?.name || vehicle.driver || 'Not assigned'}</p>
                        <p><strong>Speed:</strong> {vehicle.speed || 0} km/h</p>
                        <p><strong>Type:</strong> {vehicle.type || 'Vehicle'}</p>
                        {vehicle.currentLocation.address && (
                          <p><strong>Location:</strong> {vehicle.currentLocation.address}</p>
                        )}
                        <p><strong>Last Update:</strong> {vehicle.lastUpdate || 'Unknown'}</p>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
            
            {/* Current position marker for playback (special styling) */}
            {showRoute && selectedVehicle && selectedVehicle.currentLocation && (
              <Marker
                key={`playback-${selectedVehicle.id}`}
                position={[selectedVehicle.currentLocation.lat, selectedVehicle.currentLocation.lng]}
                icon={createPlaybackMarker(selectedVehicle.type)}
                zIndexOffset={2000}
              >
                <Popup>
                  <div className="vehicle-popup">
                    <h4 style={{ color: '#DC2626' }}>📍 {selectedVehicle.name} (Current)</h4>
                    <p><strong>Time:</strong> {selectedVehicle.lastUpdate || 'Now'}</p>
                    <p><strong>Speed:</strong> {selectedVehicle.speed || 0} km/h</p>
                  </div>
                </Popup>
              </Marker>
            )}
            
            {/* Show routes between selected vehicle and others */}
            {selectedVehicle && mapLayers.showRoutes && vehicles
              .filter(v => v.id !== selectedVehicle.id && v.currentLocation && selectedVehicle.currentLocation)
              .map(vehicle => {
                const route = generateRoute(
                  selectedVehicle.currentLocation,
                  vehicle.currentLocation,
                  5
                );
                
                return (
                  <Polyline
                    key={`route-${selectedVehicle.id}-${vehicle.id}`}
                    positions={route}
                    color="#3B82F6"
                    opacity={0.6}
                    weight={2}
                  />
                );
              })
            }
            
            <ZoomControl position="bottomright" />
          </MapContainer>
          
          {/* Map controls */}
          {showControls && (
            <div className="map-controls">
              <button 
                className="map-control-btn"
                onClick={handleResetView}
                title="Reset View"
                aria-label="Reset map view"
              >
                ↻
              </button>
              <button 
                className="map-control-btn"
                onClick={() => mapInstance?.zoomIn()}
                title="Zoom In"
                aria-label="Zoom in"
              >
                +
              </button>
              <button 
                className="map-control-btn"
                onClick={() => mapInstance?.zoomOut()}
                title="Zoom Out"
                aria-label="Zoom out"
              >
                –
              </button>
              {showRoute && routePath.length > 0 && (
                <button 
                  className="map-control-btn route-info-btn"
                  onClick={handleFitToRoute}
                  title="Fit to Route"
                  aria-label="Fit map to route"
                >
                  🗺️
                </button>
              )}
              {vehicles.length > 0 && (
                <button 
                  className="map-control-btn"
                  onClick={() => ref.current?.fitToVehicles?.()}
                  title="Fit to Vehicles"
                  aria-label="Fit map to show all vehicles"
                >
                  📍
                </button>
              )}
            </div>
          )}
          
          {/* Route info overlay */}
          {showRoute && routePath.length > 0 && (
            <div className="route-info-overlay">
              <div className="route-info">
                <span className="route-points">Points: {routePath.length}</span>
                <span className="route-distance">Distance: {routeDistance.toFixed(2)} km</span>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
});

// Helper functions
const createVehicleIcon = (type, status) => {
  const colors = {
    active: '#10B981',
    moving: '#3B82F6',
    idle: '#F59E0B',
    alert: '#EF4444',
    warning: '#F59E0B',
    inactive: '#6B7280',
    offline: '#9CA3AF',
  };
  
  const icons = {
    truck: '🚚',
    van: '🚐',
    car: '🚗',
    bus: '🚌',
    motorcycle: '🏍️',
    bicycle: '🚲',
    scooter: '🛵',
    default: '📍',
  };
  
  const color = colors[status] || '#3B82F6';
  const icon = icons[type] || icons.default;
  const isAlert = status === 'alert' || status === 'warning';
  
  const iconHtml = `
    <div style="
      background: ${color};
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      color: white;
      border: 3px solid white;
      box-shadow: 0 2px 5px rgba(0,0,0,0.3);
      ${isAlert ? 'animation: pulse 1.5s infinite;' : ''}
    ">
      ${icon}
    </div>
  `;
  
  return L.divIcon({
    html: iconHtml,
    className: `custom-vehicle-marker ${status}`,
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40],
  });
};

// Special marker for playback mode
const createPlaybackMarker = (type) => {
  const icons = {
    truck: '🚚',
    van: '🚐',
    car: '🚗',
    bus: '🚌',
    motorcycle: '🏍️',
    bicycle: '🚲',
    scooter: '🛵',
    default: '📍',
  };
  
  const iconHtml = `
    <div style="
      background: #DC2626;
      width: 50px;
      height: 50px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      color: white;
      border: 4px solid white;
      box-shadow: 0 4px 10px rgba(0,0,0,0.3);
      animation: pulse 1.5s infinite;
    ">
      ${icons[type] || icons.default}
    </div>
  `;
  
  return L.divIcon({
    html: iconHtml,
    className: 'playback-vehicle-marker',
    iconSize: [50, 50],
    iconAnchor: [25, 50],
    popupAnchor: [0, -50],
  });
};

const generateRoute = (start, end, points = 5) => {
  const route = [];
  const latStep = (end.lat - start.lat) / points;
  const lngStep = (end.lng - start.lng) / points;
  
  for (let i = 0; i <= points; i++) {
    route.push([
      start.lat + (latStep * i),
      start.lng + (lngStep * i)
    ]);
  }
  return route;
};

// Haversine formula to calculate distance between two points
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

MapComponent.displayName = 'MapComponent';

export default MapComponent;