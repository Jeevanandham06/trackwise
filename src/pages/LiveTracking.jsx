import React, { useState, useEffect, useRef, useCallback } from 'react';
import MapComponent from '../components/MapComponent';
import { mapService } from '../services/api';
import { vehicleService } from '../services/vehicleService'; // This should now work
import { 
  FiPlay, 
  FiPause, 
  FiRefreshCw, 
  FiMapPin,
  FiNavigation,
  FiSearch,
  FiMaximize,
  FiMinimize
} from 'react-icons/fi';
import './LiveTracking.css';

const LiveTracking = () => {
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [isTracking, setIsTracking] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(10);
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mapCenter, setMapCenter] = useState([28.6139, 77.2090]);
  const [mapReady, setMapReady] = useState(false);
  const [debugLogs, setDebugLogs] = useState([]);
  const pushDebug = (msg) => setDebugLogs(prev => [...prev.slice(-20), `${new Date().toLocaleTimeString()}: ${msg}`]);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    moving: 0,
    idle: 0,
    avgSpeed: 0
  });
  
  const mapRef = useRef(null);
  
  // Load vehicles on mount
  const loadVehicles = useCallback(async () => {
    try {
      setLoading(true);
      const data = await vehicleService.getAllVehicles();
      setVehicles(data);
      if (data.length > 0) {
        setSelectedVehicle(data[0]);
      }
    } catch (error) {
      console.error('Error loading vehicles:', error);
      setVehicles(getMockVehicles());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);
  
  // Real-time updates
  useEffect(() => {
    let interval;
    if (isTracking) {
      interval = setInterval(() => {
        updateVehiclePositions();
      }, refreshInterval * 1000);
    }
    return () => clearInterval(interval);
  }, [isTracking, refreshInterval]);
  
  const calculateStats = useCallback(() => {
    const total = vehicles.length;
    const active = vehicles.filter(v => v.status === 'active').length;
    const moving = vehicles.filter(v => v.status === 'active' && v.speed > 0).length;
    const idle = vehicles.filter(v => v.status === 'idle').length;
    const avgSpeed = vehicles.length > 0 
      ? Math.round(vehicles.reduce((sum, v) => sum + v.speed, 0) / vehicles.length)
      : 0;
    setStats({ total, active, moving, idle, avgSpeed });
  }, [vehicles]);

  useEffect(() => {
    calculateStats();
  }, [calculateStats]);
  
  // NOTE: loadVehicles defined above with useCallback
  
  // Local fallback mock data (in case vehicleService fails)
  const getMockVehicles = () => {
    return [
      {
        id: '1',
        name: 'Truck-01',
        type: 'truck',
        licensePlate: 'DL-01-AB-1234',
        driver: 'John Doe',
        status: 'active',
        speed: 65,
        fuelLevel: 78,
        currentLocation: {
          lat: 28.6139,
          lng: 77.2090,
          address: 'Connaught Place, Delhi'
        },
        lastUpdate: 'Just now'
      },
      {
        id: '2',
        name: 'Van-02',
        type: 'van',
        licensePlate: 'DL-02-CD-5678',
        driver: 'Jane Smith',
        status: 'idle',
        speed: 0,
        fuelLevel: 45,
        currentLocation: {
          lat: 28.7041,
          lng: 77.1025,
          address: 'India Gate, New Delhi'
        },
        lastUpdate: '2 min ago'
      },
      {
        id: '3',
        name: 'Car-03',
        type: 'car',
        licensePlate: 'HR-03-EF-9012',
        driver: 'Mike Johnson',
        status: 'active',
        speed: 85,
        fuelLevel: 92,
        currentLocation: {
          lat: 28.4595,
          lng: 77.0266,
          address: 'Cyber City, Gurugram'
        },
        lastUpdate: '1 min ago'
      },
      {
        id: '4',
        name: 'Bus-04',
        type: 'bus',
        licensePlate: 'DL-04-GH-3456',
        driver: 'Robert Brown',
        status: 'alert',
        speed: 0,
        fuelLevel: 22,
        currentLocation: {
          lat: 28.5355,
          lng: 77.3910,
          address: 'Noida Sector 62'
        },
        lastUpdate: '5 min ago'
      }
    ];
  };
  
  const updateVehiclePositions = async () => {
    try {
      // Try to get live positions from service first
      if (vehicleService.getLivePositions) {
        const livePositions = await vehicleService.getLivePositions();
        
        setVehicles(prev => prev.map(vehicle => {
          const liveData = livePositions.find(v => v.id === vehicle.id);
          if (liveData) {
            return {
              ...vehicle,
              currentLocation: {
                ...vehicle.currentLocation,
                lat: liveData.location?.lat || vehicle.currentLocation.lat,
                lng: liveData.location?.lng || vehicle.currentLocation.lng
              },
              speed: liveData.speed || vehicle.speed,
              fuelLevel: liveData.fuelLevel || vehicle.fuelLevel,
              lastUpdate: 'Just now'
            };
          }
          return vehicle;
        }));
      } else {
        // Fallback to local simulation
        setVehicles(prev => prev.map(vehicle => {
          if (vehicle.status === 'active') {
            const moveAmount = 0.001;
            return {
              ...vehicle,
              currentLocation: {
                ...vehicle.currentLocation,
                lat: vehicle.currentLocation.lat + (Math.random() - 0.5) * moveAmount,
                lng: vehicle.currentLocation.lng + (Math.random() - 0.5) * moveAmount
              },
              speed: Math.max(0, vehicle.speed + (Math.random() - 0.5) * 10),
              fuelLevel: Math.max(5, vehicle.fuelLevel - 0.1),
              lastUpdate: 'Just now'
            };
          }
          return vehicle;
        }));
      }
    } catch (error) {
      console.error('Error updating positions:', error);
    }
  };
  
  
  
  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    try {
      // Using mapService for geocoding
      const data = await mapService.geocodeAddress(searchQuery);
      
      if (data.length > 0) {
        const { lat, lon, display_name } = data[0];
        setMapCenter([parseFloat(lat), parseFloat(lon)]);
        
        // If mapRef exists, center on location; otherwise fallback to state
        if (mapRef.current && typeof mapRef.current.setView === 'function') {
          console.debug('handleSearch: using mapRef to setView', lat, lon);
          mapRef.current.setView([lat, lon], 14);
        } else {
          console.debug('handleSearch: mapRef not ready, falling back to state center');
          setMapCenter([parseFloat(lat), parseFloat(lon)]);
        }
        
        alert(`Found: ${display_name}`);
      } else {
        alert('Location not found');
      }
    } catch (error) {
      console.error('Search error:', error);
      alert('Error searching location');
    }
  };
  
  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    const mapContainer = document.querySelector('.map-section');
    if (mapContainer) {
      if (!isFullscreen) {
        mapContainer.requestFullscreen?.();
      } else {
        document.exitFullscreen?.();
      }
    }
  };
  
  const centerOnSelectedVehicle = () => {
    if (selectedVehicle?.currentLocation) {
      const { lat, lng } = selectedVehicle.currentLocation;
      if (mapRef.current && typeof mapRef.current.setView === 'function') {
        console.debug('centerOnSelectedVehicle: setting view to', lat, lng);
        mapRef.current.setView([lat, lng], 14);
      } else {
        console.debug('centerOnSelectedVehicle: mapRef not ready, updating state center');
        setMapCenter([lat, lng]);
      }
    }
  };
  
  const filterVehicles = vehicles.filter(vehicle => {
    if (filterStatus === 'all') return true;
    return vehicle.status === filterStatus;
  });
  
  const handleVehicleAction = async (action, vehicle) => {
    switch(action) {
      case 'history':
        try {
          if (vehicleService.getVehicleHistory) {
            const history = await vehicleService.getVehicleHistory(vehicle.id);
            console.log('Vehicle history:', history);
          }
          alert(`Viewing history for ${vehicle.name}`);
        } catch (error) {
          console.error('Error getting history:', error);
          alert(`Could not load history for ${vehicle.name}`);
        }
        break;
      case 'message':
        const message = prompt(`Send message to ${vehicle.driver?.name || vehicle.driver || 'Driver'}:`);
        if (message) {
          try {
            if (vehicleService.sendMessage) {
              await vehicleService.sendMessage(vehicle.id, message);
            }
            alert(`Message sent: "${message}"`);
          } catch (error) {
            console.error('Error sending message:', error);
            alert('Failed to send message');
          }
        }
        break;
      case 'fuel':
        alert(`${vehicle.name} fuel level: ${vehicle.fuelLevel}%`);
        break;
      default:
        break;
    }
  };
  
  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading vehicle data...</p>
      </div>
    );
  }
  
  return (
    <div className={`live-tracking ${isFullscreen ? 'fullscreen' : ''}`}>
      <div className="tracking-header">
        <div className="header-left">
          <h1>Live GPS Tracking</h1>
          <div className="stats-bar">
            <div className="stat-item">
              <span className="stat-value">{stats.total}</span>
              <span className="stat-label">Total</span>
            </div>
            <div className="stat-item">
              <span className="stat-value" style={{color: '#10B981'}}>{stats.active}</span>
              <span className="stat-label">Active</span>
            </div>
            <div className="stat-item">
              <span className="stat-value" style={{color: '#F59E0B'}}>{stats.moving}</span>
              <span className="stat-label">Moving</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{stats.avgSpeed}</span>
              <span className="stat-label">Avg Speed</span>
            </div>
          </div>
        </div>
        
        <div className="header-controls">
          <div className="search-box">
            <FiSearch />
            <input
              type="text"
              placeholder="Search location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button onClick={handleSearch}>Go</button>
          </div>
          
          <button 
            className={`track-btn ${isTracking ? 'active' : ''}`}
            onClick={() => setIsTracking(!isTracking)}
          >
            {isTracking ? <FiPause /> : <FiPlay />}
            <span>{isTracking ? 'Pause' : 'Resume'}</span>
          </button>
          
          <button 
            className="fullscreen-btn"
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <FiMinimize /> : <FiMaximize />}
          </button>
        </div>
      </div>
      
      <div className="controls-section">
        <div className="control-group">
          <select 
            value={refreshInterval}
            onChange={(e) => setRefreshInterval(parseInt(e.target.value))}
            className="refresh-select"
          >
            <option value="2">Refresh: 2s</option>
            <option value="5">Refresh: 5s</option>
            <option value="10">Refresh: 10s</option>
            <option value="30">Refresh: 30s</option>
          </select>
          
          <select 
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Vehicles</option>
            <option value="active">Active Only</option>
            <option value="idle">Idle Only</option>
            <option value="alert">Alert Only</option>
          </select>
          
          <button className="action-btn" onClick={centerOnSelectedVehicle}>
            <FiNavigation />
            <span>Center on Selected</span>
          </button>
        </div>
        
        <div className="control-group">
          <button className="refresh-btn" onClick={updateVehiclePositions}>
            <FiRefreshCw />
            <span>Refresh Positions</span>
          </button>
          
          <button className="action-btn" onClick={loadVehicles}>
            <FiMapPin />
            <span>Reload All</span>
          </button>
        </div>
      </div>
      
      <div className="tracking-content">
        <div className="map-section">
          <MapComponent 
            ref={mapRef}
            vehicles={filterVehicles}
            selectedVehicle={selectedVehicle}
            onVehicleSelect={setSelectedVehicle}
            center={mapCenter}
            height={isFullscreen ? "calc(100vh - 180px)" : "600px"}
            showControls={true}
            onMapReady={(map, info) => { setMapReady(true); pushDebug(`Map ready (tiles: ${info?.tileUrl || 'unknown'})`); }}
          />

          {/* Debug panel (toggle off in production) */}
          <div style={{ position: 'absolute', right: 24, top: 24, zIndex: 2000 }}>
            <div style={{ background: 'rgba(255,255,255,0.95)', border: '1px solid #e2e8f0', padding: 10, borderRadius: 8, width: 320 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <strong>Map Debug</strong>
                <small style={{ color: mapReady ? '#059669' : '#64748b' }}>{mapReady ? 'ready' : 'not ready'}</small>
              </div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <button className="action-sm primary" onClick={() => { if (mapRef.current?.fitToVehicles) { mapRef.current.fitToVehicles(); pushDebug('fitToVehicles() called'); } else { pushDebug('fitToVehicles not available'); } }}>
                  Fit Vehicles
                </button>
                <button className="action-sm" onClick={() => { if (mapRef.current?.setView) { mapRef.current.setView(mapCenter, 13); pushDebug('setView to current center'); } else { pushDebug('setView not available'); } }}>
                  Reset View
                </button>
              </div>
              <div style={{ maxHeight: 120, overflow: 'auto', fontSize: 12 }}>
                {debugLogs.slice().reverse().map((l, i) => <div key={i} style={{ padding: '2px 0', borderBottom: '1px dashed #f1f5f9' }}>{l}</div>)}
              </div>
            </div>
          </div>
        </div>
        
        <div className="sidebar-section">
          <div className="vehicle-list">
            <div className="list-header">
              <h3>Vehicles ({filterVehicles.length})</h3>
              <span className="list-subtitle">Click to select & track</span>
            </div>
            
            <div className="vehicles-container">
              {filterVehicles.map(vehicle => (
                <div
                  key={vehicle.id}
                  className={`vehicle-card ${selectedVehicle?.id === vehicle.id ? 'selected' : ''}`}
                  onClick={() => setSelectedVehicle(vehicle)}
                >
                  <div className="vehicle-icon">
                    {vehicle.type === 'truck' ? '🚚' : 
                     vehicle.type === 'van' ? '🚐' : 
                     vehicle.type === 'bus' ? '🚌' : '🚗'}
                  </div>
                  
                  <div className="vehicle-info">
                    <div className="vehicle-header">
                      <h4>{vehicle.name}</h4>
                      <span className={`status-badge ${vehicle.status}`}>
                        {vehicle.status}
                      </span>
                    </div>
                    
                    <div className="vehicle-details">
                      <div className="detail">
                        <FiNavigation />
                        <span>{vehicle.speed} km/h</span>
                      </div>
                      <div className="detail">
                        <span className="fuel-label">⛽ {vehicle.fuelLevel}%</span>
                      </div>
                    </div>
                    
                    <p className="driver-name">{vehicle.driver?.name || vehicle.driver || 'Not assigned'}</p>
                    <p className="license-plate">{vehicle.licensePlate}</p>
                    
                    <div className="vehicle-actions">
                      <button 
                        className="action-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleVehicleAction('history', vehicle);
                        }}
                      >
                        History
                      </button>
                      <button 
                        className="action-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleVehicleAction('message', vehicle);
                        }}
                      >
                        Message
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {selectedVehicle && (
            <div className="vehicle-details-panel">
              <div className="details-header">
                <h3>Vehicle Details</h3>
                <span className={`status-tag ${selectedVehicle.status}`}>
                  {selectedVehicle.status.toUpperCase()}
                </span>
              </div>
              
              <div className="details-grid">
                <div className="detail-item">
                  <label>Vehicle Name</label>
                  <span>{selectedVehicle.name}</span>
                </div>
                <div className="detail-item">
                  <label>Driver</label>
                  <span>{selectedVehicle.driver?.name || selectedVehicle.driver || 'Not assigned'}</span>
                </div>
                <div className="detail-item">
                  <label>License Plate</label>
                  <span className="license-plate">{selectedVehicle.licensePlate}</span>
                </div>
                <div className="detail-item">
                  <label>Current Speed</label>
                  <span className="speed-value">{selectedVehicle.speed} km/h</span>
                </div>
                <div className="detail-item">
                  <label>Fuel Level</label>
                  <div className="fuel-display">
                    <div className="fuel-bar">
                      <div 
                        className="fuel-fill"
                        style={{ width: `${selectedVehicle.fuelLevel}%` }}
                      ></div>
                    </div>
                    <span className="fuel-percent">{selectedVehicle.fuelLevel}%</span>
                  </div>
                </div>
                <div className="detail-item">
                  <label>Status</label>
                  <span className={`status-badge ${selectedVehicle.status}`}>
                    {selectedVehicle.status.toUpperCase()}
                  </span>
                </div>
                <div className="detail-item">
                  <label>Last Update</label>
                  <span>{selectedVehicle.lastUpdate}</span>
                </div>
                <div className="detail-item full-width">
                  <label>Location</label>
                  <span className="location-text">{selectedVehicle.currentLocation.address}</span>
                </div>
              </div>
              
              <div className="details-actions">
                <button 
                  className="action-btn primary"
                  onClick={() => handleVehicleAction('history', selectedVehicle)}
                >
                  View History
                </button>
                <button 
                  className="action-btn secondary"
                  onClick={() => handleVehicleAction('message', selectedVehicle)}
                >
                  Send Message
                </button>
                <button 
                  className="action-btn warning"
                  onClick={() => handleVehicleAction('fuel', selectedVehicle)}
                >
                  Fuel Alert
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveTracking;