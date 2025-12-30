import { useState, useCallback, useRef, useEffect } from 'react';
import { useVehicles } from './useVehicles';

export const useMap = (initialOptions = {}) => {
  const {
    initialCenter = [28.6139, 77.2090], // Delhi
    initialZoom = 12,
    defaultMapStyle = 'standard',
    enableTracking = true,
    trackingInterval = 5000,
    fitBoundsPadding = [50, 50],
    maxZoom = 18,
    minZoom = 3,
    enableAutoFit = true,
    enableClickEvents = true,
    enableTouchGestures = true
  } = initialOptions;

  const { vehicles, selectedVehicle, setSelectedVehicle, getVehicleById } = useVehicles();
  
  // Map state
  const [mapInstance, setMapInstance] = useState(null);
  const [center, setCenter] = useState(initialCenter);
  const [zoom, setZoom] = useState(initialZoom);
  const [mapStyle, setMapStyle] = useState(defaultMapStyle);
  const [isTracking, setIsTracking] = useState(enableTracking);
  const [isMapReady, setIsMapReady] = useState(false);
  const [mapControls, setMapControls] = useState({
    showZoom: true,
    showScale: true,
    showAttribution: true,
    showFullscreen: true,
    showLayers: false
  });
  
  // Map interaction state
  const [isDragging, setIsDragging] = useState(false);
  const [bounds, setBounds] = useState(null);
  const [selectedLayer, setSelectedLayer] = useState('vehicles');
  
  // Refs for tracking
  const trackingIntervalRef = useRef(null);
  const lastUpdateRef = useRef(Date.now());

  // Available map styles
  const MAP_STYLES = {
    standard: 'OpenStreetMap Standard',
    satellite: 'Satellite View',
    terrain: 'Terrain View',
    dark: 'Dark Mode',
    light: 'Light Mode'
  };

  // Initialize map instance
  const initializeMap = useCallback((mapRef, options = {}) => {
    if (!mapRef || mapInstance) return;
    
    console.log('Map initialization started');
    
    // Simulate map initialization (in real app, this would be Leaflet/MapLibre initialization)
    setTimeout(() => {
      const mockMap = {
        getCenter: () => ({ lat: center[0], lng: center[1] }),
        getZoom: () => zoom,
        setView: (latLng, zoomLevel, options = {}) => {
          setCenter([latLng.lat, latLng.lng]);
          setZoom(zoomLevel);
          console.log('Map view set to:', latLng, 'zoom:', zoomLevel);
        },
        fitBounds: (boundsArray, options = {}) => {
          console.log('Fitting bounds:', boundsArray, 'options:', options);
          // Calculate center from bounds
          const bounds = {
            north: boundsArray[0][0],
            south: boundsArray[1][0],
            east: boundsArray[1][1],
            west: boundsArray[0][1]
          };
          const centerLat = (bounds.north + bounds.south) / 2;
          const centerLng = (bounds.east + bounds.west) / 2;
          setCenter([centerLat, centerLng]);
          setZoom(zoom - 1); // Simulate zoom adjustment
        },
        invalidateSize: (options = {}) => {
          console.log('Map size invalidated');
        },
        remove: () => {
          console.log('Map removed');
        },
        // Add more mock methods as needed
      };
      
      setMapInstance(mockMap);
      setIsMapReady(true);
      
      // Trigger onReady callback if provided
      if (options.onReady) {
        options.onReady(mockMap);
      }
      
      console.log('Map initialized successfully');
    }, 100);
  }, [mapInstance, center, zoom]);

  // Calculate bounds from vehicles
  const calculateVehicleBounds = useCallback(() => {
    if (!vehicles.length) return null;
    
    const validVehicles = vehicles.filter(v => v.currentLocation);
    if (!validVehicles.length) return null;
    
    let minLat = 90;
    let maxLat = -90;
    let minLng = 180;
    let maxLng = -180;
    
    validVehicles.forEach(vehicle => {
      const lat = vehicle.currentLocation.lat;
      const lng = vehicle.currentLocation.lng;
      
      minLat = Math.min(minLat, lat);
      maxLat = Math.max(maxLat, lat);
      minLng = Math.min(minLng, lng);
      maxLng = Math.max(maxLng, lng);
    });
    
    return [
      [minLat, minLng],
      [maxLat, maxLng]
    ];
  }, [vehicles]);

  // Fit map to show all vehicles
  const fitToVehicles = useCallback((options = {}) => {
    if (!mapInstance || vehicles.length === 0) return false;
    
    const vehicleBounds = calculateVehicleBounds();
    if (!vehicleBounds) return false;
    
    try {
      mapInstance.fitBounds(vehicleBounds, {
        padding: fitBoundsPadding,
        maxZoom: options.maxZoom || maxZoom,
        animate: options.animate !== false,
        duration: options.duration || 1
      });
      
      console.log('Map fitted to vehicles:', vehicleBounds);
      return true;
    } catch (error) {
      console.error('Error fitting map to vehicles:', error);
      return false;
    }
  }, [mapInstance, vehicles, calculateVehicleBounds, fitBoundsPadding, maxZoom]);

  // Fit map to selected vehicle
  const fitToSelectedVehicle = useCallback((options = {}) => {
    if (!mapInstance || !selectedVehicle?.currentLocation) return false;
    
    try {
      const { lat, lng } = selectedVehicle.currentLocation;
      const targetZoom = options.zoom || 14;
      
      mapInstance.setView({ lat, lng }, targetZoom, {
        animate: options.animate !== false,
        duration: options.duration || 0.5
      });
      
      console.log('Map centered on selected vehicle:', selectedVehicle.name);
      return true;
    } catch (error) {
      console.error('Error centering on selected vehicle:', error);
      return false;
    }
  }, [mapInstance, selectedVehicle]);

  // Update map center and zoom
  const updateMapView = useCallback((newCenter, newZoom, options = {}) => {
    if (!mapInstance) return false;
    
    try {
      mapInstance.setView(
        { lat: newCenter[0], lng: newCenter[1] },
        newZoom,
        {
          animate: options.animate !== false,
          duration: options.duration || 0.5
        }
      );
      
      setCenter(newCenter);
      setZoom(newZoom);
      return true;
    } catch (error) {
      console.error('Error updating map view:', error);
      return false;
    }
  }, [mapInstance]);

  // Reset map to default view
  const resetMapView = useCallback((options = {}) => {
    return updateMapView(initialCenter, initialZoom, options);
  }, [updateMapView, initialCenter, initialZoom]);

  // Toggle map tracking
  const toggleTracking = useCallback((enabled) => {
    const newTrackingState = enabled !== undefined ? enabled : !isTracking;
    setIsTracking(newTrackingState);
    
    if (newTrackingState) {
      console.log('Map tracking enabled');
    } else {
      console.log('Map tracking disabled');
    }
    
    return newTrackingState;
  }, [isTracking]);

  // Select a vehicle and center map on it
  const selectVehicle = useCallback((vehicle, options = {}) => {
    if (!vehicle) {
      setSelectedVehicle(null);
      return;
    }
    
    setSelectedVehicle(vehicle);
    
    // Center map on vehicle if option is enabled
    if (options.centerOnVehicle !== false && vehicle.currentLocation) {
      setTimeout(() => {
        fitToSelectedVehicle({
          zoom: options.zoom || 14,
          animate: options.animate !== false
        });
      }, 100);
    }
    
    console.log('Vehicle selected:', vehicle.name);
  }, [fitToSelectedVehicle, setSelectedVehicle]);

  // Get vehicle marker configuration
  const getVehicleMarkerConfig = useCallback((vehicle) => {
    const statusColors = {
      active: '#10B981',
      moving: '#3B82F6',
      idle: '#F59E0B',
      alert: '#EF4444',
      warning: '#F59E0B',
      inactive: '#6B7280',
      offline: '#9CA3AF',
      maintenance: '#8B5CF6'
    };
    
    const typeIcons = {
      truck: '🚚',
      van: '🚐',
      car: '🚗',
      bus: '🚌',
      motorcycle: '🏍️',
      bicycle: '🚲',
      scooter: '🛵',
      default: '📍'
    };
    
    const isSelected = selectedVehicle?.id === vehicle.id;
    const color = statusColors[vehicle.status] || '#3B82F6';
    const icon = typeIcons[vehicle.type] || typeIcons.default;
    
    return {
      color,
      icon,
      isSelected,
      size: isSelected ? 48 : 40,
      pulse: vehicle.status === 'alert' || vehicle.status === 'warning',
      opacity: vehicle.status === 'inactive' ? 0.6 : 1,
      zIndex: isSelected ? 1000 : 500
    };
  }, [selectedVehicle]);

  // Handle map click
  const handleMapClick = useCallback((event, coordinates) => {
    if (!enableClickEvents) return;
    
    console.log('Map clicked at:', coordinates);
    
    // Dispatch custom event for map click
    const mapClickEvent = new CustomEvent('map-click', {
      detail: {
        coordinates,
        latLng: { lat: coordinates[0], lng: coordinates[1] },
        timestamp: new Date().toISOString(),
        source: 'useMap'
      }
    });
    window.dispatchEvent(mapClickEvent);
    
    // Deselect vehicle if clicking empty space
    if (selectedVehicle) {
      setSelectedVehicle(null);
    }
  }, [enableClickEvents, selectedVehicle, setSelectedVehicle]);

  // Handle vehicle marker click
  const handleVehicleClick = useCallback((vehicle, event) => {
    if (event) {
      event.stopPropagation();
    }
    
    selectVehicle(vehicle, { centerOnVehicle: true });
    
    // Dispatch custom event for vehicle click
    const vehicleClickEvent = new CustomEvent('vehicle-marker-click', {
      detail: {
        vehicle,
        coordinates: vehicle.currentLocation,
        timestamp: new Date().toISOString()
      }
    });
    window.dispatchEvent(vehicleClickEvent);
  }, [selectVehicle]);

  // Update map controls visibility
  const updateMapControls = useCallback((controlUpdates) => {
    setMapControls(prev => ({
      ...prev,
      ...controlUpdates
    }));
  }, []);

  // Change map style
  const changeMapStyle = useCallback((style) => {
    if (MAP_STYLES[style]) {
      setMapStyle(style);
      console.log('Map style changed to:', style);
      return true;
    }
    console.warn('Invalid map style:', style);
    return false;
  }, []);

  // Get available map styles
  const getAvailableMapStyles = useCallback(() => {
    return Object.entries(MAP_STYLES).map(([key, label]) => ({
      value: key,
      label,
      isActive: mapStyle === key
    }));
  }, [mapStyle]);

  // Simulate real-time vehicle position updates
  const simulateVehicleUpdates = useCallback(() => {
    if (!isTracking || vehicles.length === 0) return;
    
    const now = Date.now();
    const timeSinceLastUpdate = now - lastUpdateRef.current;
    
    if (timeSinceLastUpdate >= trackingInterval) {
      lastUpdateRef.current = now;
      
      // In a real app, this would fetch from API
      console.log('Simulating vehicle position updates...');
      
      // Update map bounds if auto-fit is enabled
      if (enableAutoFit && mapInstance) {
        fitToVehicles();
      }
    }
  }, [isTracking, vehicles, trackingInterval, enableAutoFit, mapInstance, fitToVehicles]);

  // Clean up map resources
  const cleanupMap = useCallback(() => {
    if (mapInstance) {
      // Clean up map instance
      if (typeof mapInstance.remove === 'function') {
        mapInstance.remove();
      }
      setMapInstance(null);
    }
    
    // Clear any intervals
    if (trackingIntervalRef.current) {
      clearInterval(trackingIntervalRef.current);
      trackingIntervalRef.current = null;
    }
    
    setIsMapReady(false);
    console.log('Map resources cleaned up');
  }, [mapInstance]);

  // Initialize tracking interval
  useEffect(() => {
    if (isTracking && trackingInterval > 0) {
      // Clear existing interval
      if (trackingIntervalRef.current) {
        clearInterval(trackingIntervalRef.current);
      }
      
      // Set new interval
      trackingIntervalRef.current = setInterval(simulateVehicleUpdates, trackingInterval);
      
      return () => {
        if (trackingIntervalRef.current) {
          clearInterval(trackingIntervalRef.current);
        }
      };
    }
  }, [isTracking, trackingInterval, simulateVehicleUpdates]);

  // Auto-fit to vehicles when they change
  useEffect(() => {
    if (enableAutoFit && isMapReady && vehicles.length > 0) {
      // Small delay to ensure map is ready
      const timer = setTimeout(() => {
        fitToVehicles();
      }, 300);
      
      return () => clearTimeout(timer);
    }
  }, [vehicles, enableAutoFit, isMapReady, fitToVehicles]);

  // Update bounds when map view changes
  useEffect(() => {
    if (mapInstance) {
      // In a real implementation, this would get bounds from map instance
      // For now, we'll simulate bounds calculation
      const simulatedBounds = calculateVehicleBounds();
      setBounds(simulatedBounds);
    }
  }, [center, zoom, mapInstance, vehicles, calculateVehicleBounds]);

  // Cleanup on unmount
  useEffect(() => {
    return cleanupMap;
  }, [cleanupMap]);

  return {
    // State
    mapInstance,
    isMapReady,
    center,
    zoom,
    mapStyle,
    isTracking,
    mapControls,
    bounds,
    isDragging,
    selectedLayer,
    
    // Actions
    initializeMap,
    cleanupMap,
    selectVehicle,
    fitToVehicles,
    fitToSelectedVehicle,
    updateMapView,
    resetMapView,
    toggleTracking,
    handleMapClick,
    handleVehicleClick,
    updateMapControls,
    changeMapStyle,
    
    // Getters
    getVehicleMarkerConfig,
    getAvailableMapStyles,
    calculateVehicleBounds,
    
    // Configuration
    MAP_STYLES,
    fitBoundsPadding,
    maxZoom,
    minZoom,
    trackingInterval,
    
    // Events
    onMapReady: (callback) => {
      if (isMapReady && mapInstance) {
        callback(mapInstance);
      }
    }
  };
};

// Helper function to calculate distance between two coordinates
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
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

// Helper function to calculate bounds center
export const calculateBoundsCenter = (bounds) => {
  if (!bounds) return null;
  
  const [[minLat, minLng], [maxLat, maxLng]] = bounds;
  return [
    (minLat + maxLat) / 2,
    (minLng + maxLng) / 2
  ];
};

// Default export
export default useMap;