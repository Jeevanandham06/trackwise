import React, { useState, useEffect, useRef, useCallback } from 'react';
import MapComponent from '../components/MapComponent';
import { vehicleService } from '../services/vehicleService';
import {
  FiPlay,
  FiPause,
  FiRewind,
  FiFastForward,
  FiCalendar,
  FiMapPin,
  FiClock,
  FiDownload
} from 'react-icons/fi';
import Slider from 'rc-slider';
import 'rc-slider/assets/index.css';
import './RoutePlayback.css';

const RoutePlayback = () => {
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [vehicleHistory, setVehicleHistory] = useState([]);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeIndex, setCurrentTimeIndex] = useState(0);
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });
  const [playbackProgress, setPlaybackProgress] = useState(0);
  const [routePath, setRoutePath] = useState([]);
  const [loading, setLoading] = useState(false);
  
  
  const mapRef = useRef(null);
  const playbackInterval = useRef(null);
  
  // Load vehicles on mount
  const loadVehicles = useCallback(async () => {
    try {
      const data = await vehicleService.getAllVehicles();
      setVehicles(data);
      if (data.length > 0) {
        setSelectedVehicle(data[0]);
      }
    } catch (error) {
      console.error('Error loading vehicles:', error);
    }
  }, []);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);
  
  // Load vehicle history when vehicle is selected
  const loadVehicleHistory = useCallback(async (vehicleId) => {
    try {
      setLoading(true);
      const history = await vehicleService.getVehicleHistory(vehicleId);
      
      // Format history data
      const formattedHistory = history.map((point, index) => ({
        ...point,
        index,
        timestamp: new Date(point.timestamp),
        formattedTime: new Date(point.timestamp).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit'
        }),
        formattedDate: new Date(point.timestamp).toLocaleDateString()
      }));
      
      setVehicleHistory(formattedHistory);
      
      // Extract route path for the map
      const path = formattedHistory.map(point => [
        point.location.lat,
        point.location.lng
      ]);
      setRoutePath(path);
      
      // Set initial position
      if (formattedHistory.length > 0) {
        setCurrentTimeIndex(0);
        setPlaybackProgress(0);
      }
    } catch (error) {
      console.error('Error loading vehicle history:', error);
      // Generate mock history for testing
      generateMockHistory();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedVehicle) {
      loadVehicleHistory(selectedVehicle.id);
    }
  }, [selectedVehicle, loadVehicleHistory, dateRange]);
  
  // Update playback progress helper (memoized)
  const updatePlaybackProgress = useCallback((index) => {
    if (vehicleHistory.length > 0) {
      const progress = (index / (vehicleHistory.length - 1)) * 100;
      setPlaybackProgress(progress);
    }
  }, [vehicleHistory]);

  // Handle playback
  useEffect(() => {
    if (isPlaying && vehicleHistory.length > 0) {
      playbackInterval.current = setInterval(() => {
        setCurrentTimeIndex(prev => {
          const nextIndex = prev + 1;
          if (nextIndex >= vehicleHistory.length) {
            setIsPlaying(false);
            return 0;
          }
          updatePlaybackProgress(nextIndex);
          return nextIndex;
        });
      }, 1000 / playbackSpeed);
    } else {
      clearInterval(playbackInterval.current);
    }
    
    return () => clearInterval(playbackInterval.current);
  }, [isPlaying, playbackSpeed, vehicleHistory.length, updatePlaybackProgress]);
  
  // Update map when playback progresses
  useEffect(() => {
    if (vehicleHistory.length > 0 && currentTimeIndex < vehicleHistory.length) {
      const currentPosition = vehicleHistory[currentTimeIndex];
      if (currentPosition && mapRef.current) {
        const { lat, lng } = currentPosition.location;
        mapRef.current.setView([lat, lng], 16);
      }
    }
  }, [currentTimeIndex, vehicleHistory]);
  
  
  const generateMockHistory = () => {
    const mockHistory = [];
    const baseLat = 28.6139;
    const baseLng = 77.2090;
    const now = new Date();
    
    // Generate 50 points over last 24 hours
    for (let i = 0; i < 50; i++) {
      const time = new Date(now.getTime() - (48 - i) * 30 * 60000); // Every 30 minutes
      mockHistory.push({
        timestamp: time.toISOString(),
        location: {
          lat: baseLat + (Math.sin(i * 0.3) * 0.05),
          lng: baseLng + (Math.cos(i * 0.3) * 0.05)
        },
        speed: 30 + Math.sin(i * 0.5) * 20,
        fuelLevel: 100 - i * 0.5,
        event: i % 5 === 0 ? 'Stop' : 'Moving',
        index: i,
        formattedTime: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        formattedDate: time.toLocaleDateString()
      });
    }
    
    setVehicleHistory(mockHistory);
    
    const path = mockHistory.map(point => [
      point.location.lat,
      point.location.lng
    ]);
    setRoutePath(path);
  };
  
  
  const handlePlayPause = () => {
    if (vehicleHistory.length === 0) return;
    
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (currentTimeIndex >= vehicleHistory.length - 1) {
        setCurrentTimeIndex(0);
        setPlaybackProgress(0);
      }
      setIsPlaying(true);
    }
  };
  
  const handleRewind = () => {
    setIsPlaying(false);
    const newIndex = Math.max(0, currentTimeIndex - Math.floor(vehicleHistory.length * 0.1));
    setCurrentTimeIndex(newIndex);
    updatePlaybackProgress(newIndex);
  };
  
  const handleFastForward = () => {
    setIsPlaying(false);
    const newIndex = Math.min(vehicleHistory.length - 1, currentTimeIndex + Math.floor(vehicleHistory.length * 0.1));
    setCurrentTimeIndex(newIndex);
    updatePlaybackProgress(newIndex);
  };
  
  const handleSliderChange = (value) => {
    setIsPlaying(false);
    const index = Math.floor((value / 100) * (vehicleHistory.length - 1));
    setCurrentTimeIndex(index);
    setPlaybackProgress(value);
  };
  
  const handleSpeedChange = (speed) => {
    setPlaybackSpeed(speed);
  };
  
  const handleDateChange = (type, value) => {
    setDateRange(prev => ({
      ...prev,
      [type]: value
    }));
    setIsPlaying(false);
  };
  
  const handleVehicleSelect = (vehicle) => {
    setSelectedVehicle(vehicle);
    setIsPlaying(false);
    setCurrentTimeIndex(0);
    setPlaybackProgress(0);
  };
  
  const handleExportRoute = () => {
    if (!selectedVehicle || vehicleHistory.length === 0) return;
    
    const routeData = {
      vehicle: selectedVehicle.name,
      period: `${dateRange.start} to ${dateRange.end}`,
      points: vehicleHistory.length,
      totalDistance: calculateTotalDistance(),
      history: vehicleHistory
    };
    
    const dataStr = JSON.stringify(routeData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `${selectedVehicle.name}_route_${dateRange.start}_to_${dateRange.end}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };
  
  const calculateTotalDistance = () => {
    if (vehicleHistory.length < 2) return 0;
    
    let totalDistance = 0;
    for (let i = 1; i < vehicleHistory.length; i++) {
      const prev = vehicleHistory[i - 1].location;
      const curr = vehicleHistory[i].location;
      totalDistance += calculateDistance(prev.lat, prev.lng, curr.lat, curr.lng);
    }
    
    return totalDistance.toFixed(2);
  };
  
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
  
  const getCurrentPosition = () => {
    if (vehicleHistory.length > 0 && currentTimeIndex < vehicleHistory.length) {
      return vehicleHistory[currentTimeIndex];
    }
    return null;
  };
  
  const getRouteStats = () => {
    if (vehicleHistory.length === 0) return null;
    
    const totalDistance = calculateTotalDistance();
    const avgSpeed = vehicleHistory.reduce((sum, point) => sum + (point.speed || 0), 0) / vehicleHistory.length;
    const duration = vehicleHistory.length > 1 
      ? (new Date(vehicleHistory[vehicleHistory.length - 1].timestamp) - new Date(vehicleHistory[0].timestamp)) / (1000 * 60 * 60)
      : 0;
    
    return {
      totalDistance: parseFloat(totalDistance).toFixed(2),
      avgSpeed: avgSpeed.toFixed(1),
      duration: duration.toFixed(1),
      points: vehicleHistory.length,
      startTime: vehicleHistory[0]?.formattedTime || 'N/A',
      endTime: vehicleHistory[vehicleHistory.length - 1]?.formattedTime || 'N/A'
    };
  };
  
  const routeStats = getRouteStats();
  const currentPosition = getCurrentPosition();
  
  if (loading && vehicleHistory.length === 0) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading route data...</p>
      </div>
    );
  }
  
  return (
    <div className="route-playback">
      <div className="playback-header">
        <h1>Route Playback</h1>
        <div className="header-actions">
          <div className="date-filter">
            <FiCalendar />
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => handleDateChange('start', e.target.value)}
            />
            <span>to</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => handleDateChange('end', e.target.value)}
            />
          </div>
          
          <div className="action-buttons">
            <button 
              className="action-btn"
              onClick={handleExportRoute}
              disabled={!selectedVehicle || vehicleHistory.length === 0}
            >
              <FiDownload />
              <span>Export Route</span>
            </button>
          </div>
        </div>
      </div>
      
      <div className="playback-content">
        <div className="map-section">
          <MapComponent 
            ref={mapRef}
            vehicles={selectedVehicle ? [{
              ...selectedVehicle,
              currentLocation: currentPosition?.location || selectedVehicle.currentLocation
            }] : []}
            selectedVehicle={selectedVehicle}
            onVehicleSelect={handleVehicleSelect}
            routePath={routePath}
            height="500px"
            showControls={true}
            showRoute={true}
          />
        </div>
        
        <div className="playback-controls">
          <div className="vehicle-selector">
            <h3>Select Vehicle</h3>
            <div className="vehicle-list">
              {vehicles.map(vehicle => (
                <div
                  key={vehicle.id}
                  className={`vehicle-item ${selectedVehicle?.id === vehicle.id ? 'selected' : ''}`}
                  onClick={() => handleVehicleSelect(vehicle)}
                >
                  <div className="vehicle-icon">
                    {vehicle.type === 'truck' ? '🚚' : 
                     vehicle.type === 'van' ? '🚐' : 
                     vehicle.type === 'bus' ? '🚌' : '🚗'}
                  </div>
                  <div className="vehicle-info">
                    <h4>{vehicle.name}</h4>
                    <p>{vehicle.driver?.name || vehicle.driver || 'Not assigned'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {selectedVehicle && (
            <div className="playback-panel">
              <div className="playback-header">
                <h3>Playback Controls</h3>
                <div className="speed-controls">
                  <span>Speed:</span>
                  <div className="speed-buttons">
                    {[0.5, 1, 2, 5].map(speed => (
                      <button
                        key={speed}
                        className={`speed-btn ${playbackSpeed === speed ? 'active' : ''}`}
                        onClick={() => handleSpeedChange(speed)}
                      >
                        {speed}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="playback-timeline">
                <div className="timeline-info">
                  {currentPosition && (
                    <div className="current-time">
                      <FiClock />
                      <span>{currentPosition.formattedTime}</span>
                      <span className="date">{currentPosition.formattedDate}</span>
                    </div>
                  )}
                  <div className="progress-text">
                    {currentTimeIndex + 1} / {vehicleHistory.length} points
                  </div>
                </div>
                
                <div className="timeline-slider">
                  <Slider
                    value={playbackProgress}
                    onChange={handleSliderChange}
                    min={0}
                    max={100}
                    step={0.1}
                    trackStyle={{ backgroundColor: '#3B82F6', height: 6 }}
                    railStyle={{ backgroundColor: '#e5e7eb', height: 6 }}
                    handleStyle={{
                      height: 20,
                      width: 20,
                      marginTop: -7,
                      backgroundColor: '#3B82F6',
                      border: '3px solid white',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                    }}
                  />
                </div>
                
                <div className="playback-buttons">
                  <button className="control-btn" onClick={handleRewind}>
                    <FiRewind />
                  </button>
                  <button 
                    className={`control-btn play-btn ${isPlaying ? 'playing' : ''}`}
                    onClick={handlePlayPause}
                    disabled={vehicleHistory.length === 0}
                  >
                    {isPlaying ? <FiPause /> : <FiPlay />}
                  </button>
                  <button className="control-btn" onClick={handleFastForward}>
                    <FiFastForward />
                  </button>
                </div>
              </div>
              
              {routeStats && (
                <div className="route-stats">
                  <h4>Route Statistics</h4>
                  <div className="stats-grid">
                    <div className="stat-item">
                      <div className="stat-label">Total Distance</div>
                      <div className="stat-value">{routeStats.totalDistance} km</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-label">Avg Speed</div>
                      <div className="stat-value">{routeStats.avgSpeed} km/h</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-label">Duration</div>
                      <div className="stat-value">{routeStats.duration} hrs</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-label">Data Points</div>
                      <div className="stat-value">{routeStats.points}</div>
                    </div>
                  </div>
                </div>
              )}
              
              {currentPosition && (
                <div className="current-position">
                  <h4>Current Position</h4>
                  <div className="position-info">
                    <div className="info-item">
                      <span className="label">Speed:</span>
                      <span className="value">{currentPosition.speed || 0} km/h</span>
                    </div>
                    <div className="info-item">
                      <span className="label">Fuel:</span>
                      <span className="value">{currentPosition.fuelLevel || 'N/A'}%</span>
                    </div>
                    <div className="info-item">
                      <span className="label">Event:</span>
                      <span className="value">{currentPosition.event || 'Moving'}</span>
                    </div>
                    <div className="info-item full-width">
                      <span className="label">Coordinates:</span>
                      <span className="value">
                        {currentPosition.location.lat.toFixed(6)}, {currentPosition.location.lng.toFixed(6)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      <div className="route-history">
        <div className="section-header">
          <h3>Route History Points</h3>
          <span className="subtitle">{vehicleHistory.length} data points loaded</span>
        </div>
        
        {vehicleHistory.length > 0 ? (
          <div className="history-table-container">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Coordinates</th>
                  <th>Speed</th>
                  <th>Fuel</th>
                  <th>Event</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {vehicleHistory.slice(0, 10).map((point, index) => (
                  <tr 
                    key={index}
                    className={currentTimeIndex === index ? 'active' : ''}
                    onClick={() => {
                      setCurrentTimeIndex(index);
                      updatePlaybackProgress(index);
                    }}
                  >
                    <td>
                      <div className="time-cell">
                        <span className="time">{point.formattedTime}</span>
                        <span className="date">{point.formattedDate}</span>
                      </div>
                    </td>
                    <td>
                      {point.location.lat.toFixed(4)}, {point.location.lng.toFixed(4)}
                    </td>
                    <td>{point.speed || 0} km/h</td>
                    <td>
                      <div className="fuel-cell">
                        <div className="fuel-bar-small">
                          <div 
                            className="fuel-fill-small"
                            style={{ width: `${point.fuelLevel || 0}%` }}
                          ></div>
                        </div>
                        <span>{point.fuelLevel || 0}%</span>
                      </div>
                    </td>
                    <td>
                      <span className={`event-tag ${point.event?.toLowerCase() || 'moving'}`}>
                        {point.event || 'Moving'}
                      </span>
                    </td>
                    <td>
                      <span className={`status-indicator ${currentTimeIndex === index ? 'active' : ''}`}>
                        {currentTimeIndex === index ? 'Current' : 'Past'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {vehicleHistory.length > 10 && (
              <div className="table-footer">
                Showing 10 of {vehicleHistory.length} points. 
                <button className="view-all">View All Points</button>
              </div>
            )}
          </div>
        ) : (
          <div className="no-history">
            <div className="empty-state">
              <FiMapPin size={48} />
              <h4>No Route History</h4>
              <p>Select a vehicle and date range to view route history</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RoutePlayback;