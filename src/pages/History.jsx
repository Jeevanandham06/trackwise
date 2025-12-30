import React, { useState } from 'react';
import { 
  FiCalendar, 
  FiFilter,
  FiDownload,
  FiSearch,
  FiMapPin,
  FiNavigation,
  FiClock,
  FiBarChart2
} from 'react-icons/fi';
import { format } from 'date-fns';
import './History.css';

const History = () => {
  const [filter, setFilter] = useState('all');
  const [dateRange, setDateRange] = useState({
    start: '2024-01-01',
    end: '2024-01-15'
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTrip, setSelectedTrip] = useState(null);

  const trips = [
    {
      id: 1,
      vehicle: 'Truck-01',
      driver: 'John Doe',
      startTime: new Date('2024-01-15T08:00:00'),
      endTime: new Date('2024-01-15T17:00:00'),
      startLocation: 'Mumbai Warehouse',
      endLocation: 'Pune Distribution Center',
      distance: 320,
      duration: '9 hours',
      averageSpeed: 65,
      maxSpeed: 95,
      fuelConsumed: 45,
      stops: 3,
      status: 'completed'
    },
    {
      id: 2,
      vehicle: 'Van-02',
      driver: 'Jane Smith',
      startTime: new Date('2024-01-14T09:30:00'),
      endTime: new Date('2024-01-14T16:30:00'),
      startLocation: 'Delhi Office',
      endLocation: 'Gurgaon Client Site',
      distance: 180,
      duration: '7 hours',
      averageSpeed: 58,
      maxSpeed: 85,
      fuelConsumed: 25,
      stops: 5,
      status: 'completed'
    },
    {
      id: 3,
      vehicle: 'Car-03',
      driver: 'Mike Johnson',
      startTime: new Date('2024-01-13T10:00:00'),
      endTime: new Date('2024-01-13T18:00:00'),
      startLocation: 'Bangalore Tech Park',
      endLocation: 'Hyderabad Office',
      distance: 560,
      duration: '8 hours',
      averageSpeed: 70,
      maxSpeed: 105,
      fuelConsumed: 60,
      stops: 2,
      status: 'completed'
    },
    {
      id: 4,
      vehicle: 'Truck-02',
      driver: 'Robert Brown',
      startTime: new Date('2024-01-12T07:00:00'),
      endTime: new Date('2024-01-12T20:00:00'),
      startLocation: 'Chennai Port',
      endLocation: 'Bangalore Warehouse',
      distance: 340,
      duration: '13 hours',
      averageSpeed: 62,
      maxSpeed: 90,
      fuelConsumed: 50,
      stops: 1,
      status: 'completed'
    },
    {
      id: 5,
      vehicle: 'Van-01',
      driver: 'Sarah Wilson',
      startTime: new Date('2024-01-11T08:45:00'),
      endTime: new Date('2024-01-11T15:30:00'),
      startLocation: 'Kolkata Depot',
      endLocation: 'Howrah Station',
      distance: 120,
      duration: '6.75 hours',
      averageSpeed: 55,
      maxSpeed: 80,
      fuelConsumed: 18,
      stops: 4,
      status: 'completed'
    },
  ];

  const filteredTrips = trips.filter(trip => {
    if (filter !== 'all' && trip.status !== filter) return false;
    const searchLower = searchQuery.toLowerCase();
    const driverStr = (trip.driver?.name || trip.driver || '').toLowerCase();

    if (searchQuery && !trip.vehicle.toLowerCase().includes(searchLower) && 
        !driverStr.includes(searchLower)) {
      return false;
    }
    return true;
  });

  const formatDate = (date) => {
    return format(date, 'MMM dd, yyyy');
  };

  const formatTime = (date) => {
    return format(date, 'hh:mm a');
  };

  const handleExport = () => {
    // In a real app, this would generate and download a CSV/Excel file
    alert('Export functionality would generate a CSV file in a real application');
  };

  return (
    <div className="history">
      <div className="history-header">
        <h1>Trip History</h1>
        <button className="export-btn" onClick={handleExport}>
          <FiDownload />
          <span>Export History</span>
        </button>
      </div>

      <div className="filters-section">
        <div className="filter-controls">
          <div className="search-box">
            <FiSearch />
            <input
              type="text"
              placeholder="Search by vehicle or driver..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="filter-group">
            <FiCalendar />
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
            />
            <span>to</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
            />
          </div>
          
          <div className="filter-group">
            <FiFilter />
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All Trips</option>
              <option value="completed">Completed</option>
              <option value="in-progress">In Progress</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      <div className="history-content">
        <div className="trips-list">
          <div className="list-header">
            <h3>Recent Trips</h3>
            <span className="count">{filteredTrips.length} trips found</span>
          </div>
          
          <div className="trips-container">
            {filteredTrips.map(trip => (
              <div
                key={trip.id}
                className={`trip-card ${selectedTrip?.id === trip.id ? 'selected' : ''}`}
                onClick={() => setSelectedTrip(trip)}
              >
                <div className="trip-header">
                  <div className="vehicle-info">
                    <div className="vehicle-icon">
                      {trip.vehicle.includes('Truck') ? '🚚' : 
                       trip.vehicle.includes('Van') ? '🚐' : '🚗'}
                    </div>
                    <div>
                      <h4>{trip.vehicle}</h4>
                      <p className="driver">{trip.driver?.name || trip.driver || '—'}</p>
                    </div>
                  </div>
                  <div className="trip-date">
                    {formatDate(trip.startTime)}
                  </div>
                </div>
                
                <div className="trip-route">
                  <div className="route-point start">
                    <FiMapPin />
                    <span className="location">{trip.startLocation}</span>
                    <span className="time">{formatTime(trip.startTime)}</span>
                  </div>
                  <div className="route-line">
                    <div className="line"></div>
                    <div className="duration">{trip.duration}</div>
                  </div>
                  <div className="route-point end">
                    <FiMapPin />
                    <span className="location">{trip.endLocation}</span>
                    <span className="time">{formatTime(trip.endTime)}</span>
                  </div>
                </div>
                
                <div className="trip-stats">
                  <div className="stat">
                    <FiNavigation />
                    <div>
                      <span className="value">{trip.distance} km</span>
                      <span className="label">Distance</span>
                    </div>
                  </div>
                  <div className="stat">
                    <FiClock />
                    <div>
                      <span className="value">{trip.averageSpeed} km/h</span>
                      <span className="label">Avg Speed</span>
                    </div>
                  </div>
                  <div className="stat">
                    <FiBarChart2 />
                    <div>
                      <span className="value">{trip.fuelConsumed} L</span>
                      <span className="label">Fuel Used</span>
                    </div>
                  </div>
                </div>
                
                <div className="trip-footer">
                  <div className="stops">
                    <span className="stop-count">{trip.stops} stops</span>
                  </div>
                  <div className={`status ${trip.status}`}>
                    {trip.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="trip-details">
          {selectedTrip ? (
            <div className="details-card">
              <div className="details-header">
                <h3>Trip Details</h3>
                <div className={`status-tag ${selectedTrip.status}`}>
                  {selectedTrip.status.toUpperCase()}
                </div>
              </div>
              
              <div className="vehicle-display">
                <div className="vehicle-icon-large">
                  {selectedTrip.vehicle.includes('Truck') ? '🚚' : 
                   selectedTrip.vehicle.includes('Van') ? '🚐' : '🚗'}
                </div>
                <div>
                  <h2>{selectedTrip.vehicle}</h2>
                  <p className="driver-name">{selectedTrip.driver?.name || selectedTrip.driver || '—'}</p>
                </div>
              </div>
              
              <div className="details-grid">
                <div className="detail-card">
                  <h4>Route Information</h4>
                  <div className="route-details">
                    <div className="route-point">
                      <div className="point-marker start"></div>
                      <div>
                        <p className="location">{selectedTrip.startLocation}</p>
                        <p className="time">{formatTime(selectedTrip.startTime)}</p>
                      </div>
                    </div>
                    <div className="route-divider">
                      <div className="line"></div>
                      <div className="distance">{selectedTrip.distance} km</div>
                    </div>
                    <div className="route-point">
                      <div className="point-marker end"></div>
                      <div>
                        <p className="location">{selectedTrip.endLocation}</p>
                        <p className="time">{formatTime(selectedTrip.endTime)}</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="detail-card">
                  <h4>Trip Statistics</h4>
                  <div className="stats-grid">
                    <div className="stat-item">
                      <span className="label">Distance</span>
                      <span className="value">{selectedTrip.distance} km</span>
                    </div>
                    <div className="stat-item">
                      <span className="label">Duration</span>
                      <span className="value">{selectedTrip.duration}</span>
                    </div>
                    <div className="stat-item">
                      <span className="label">Avg Speed</span>
                      <span className="value">{selectedTrip.averageSpeed} km/h</span>
                    </div>
                    <div className="stat-item">
                      <span className="label">Max Speed</span>
                      <span className="value">{selectedTrip.maxSpeed} km/h</span>
                    </div>
                    <div className="stat-item">
                      <span className="label">Fuel Consumed</span>
                      <span className="value">{selectedTrip.fuelConsumed} L</span>
                    </div>
                    <div className="stat-item">
                      <span className="label">Number of Stops</span>
                      <span className="value">{selectedTrip.stops}</span>
                    </div>
                  </div>
                </div>
                
                <div className="detail-card">
                  <h4>Trip Summary</h4>
                  <div className="summary">
                    <p>Trip completed on {formatDate(selectedTrip.endTime)}</p>
                    <p>Vehicle returned to base location</p>
                    <p>No incidents reported during the trip</p>
                    <p>All scheduled deliveries completed</p>
                  </div>
                </div>
                
                <div className="detail-card">
                  <h4>Actions</h4>
                  <div className="action-buttons">
                    <button className="action-btn">
                      <FiMapPin />
                      <span>View on Map</span>
                    </button>
                    <button className="action-btn">
                      <FiBarChart2 />
                      <span>Generate Report</span>
                    </button>
                    <button className="action-btn">
                      <FiDownload />
                      <span>Download Details</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="empty-state">
              <FiMapPin />
              <h4>Select a trip to view details</h4>
              <p>Click on any trip from the list to see detailed information</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default History;
