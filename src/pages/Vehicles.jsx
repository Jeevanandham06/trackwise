import React, { useState } from 'react';
import {
  FiTruck,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiActivity,
  FiMapPin,
  FiClock,
  FiFilter,
  FiSearch
} from 'react-icons/fi';
import './Vehicles.css';

const Vehicles = () => {
  const [vehicles, setVehicles] = useState([
    {
      id: 1,
      name: 'Truck-01',
      type: 'truck',
      licensePlate: 'TN-01-AB-1234',
      model: 'Tata 1613',
      year: 2022,
      driver: 'MARI MUTHU',
      status: 'active',
      location: 'Mumbai - Pune Highway',
      speed: 65,
      fuelLevel: 78,
      lastMaintenance: '2024-01-10',
      nextMaintenance: '2024-02-10',
      totalDistance: 45230,
      avgFuelConsumption: 4.2
    },
    {
      id: 2,
      name: 'BOSS-01',
      type: 'BOSS LEYLAND',
      licensePlate: 'TN-02-CD-5678',
      model: 'ASHOK LEYLAND 1616',
      year: 2019,
      driver: 'Jeevanandham',
      status: 'idle',
      location: 'Delhi NCR',
      speed: 0,
      fuelLevel: 45,
      lastMaintenance: '2024-01-05',
      nextMaintenance: '2024-02-05',
      totalDistance: 32150,
      avgFuelConsumption: 3.8
    },
    {
      id: 3,
      name: 'Car-01',
      type: 'car',
      licensePlate: 'TN-03-EF-9012',
      model: 'Toyota Innova',
      year: 2023,
      driver: 'Sinoj K',
      status: 'maintenance',
      location: 'Service Center',
      speed: 0,
      fuelLevel: 90,
      lastMaintenance: '2024-01-15',
      nextMaintenance: '2024-03-15',
      totalDistance: 12500,
      avgFuelConsumption: 5.1
    },
    {
      id: 4,
      name: 'Truck-02',
      type: 'truck',
      licensePlate: 'TN-04-GH-3456',
      model: 'Ashok Leyland 1920',
      year: 2020,
      driver: 'Robert Brown',
      status: 'active',
      location: 'Chennai - Bangalore Highway',
      speed: 72,
      fuelLevel: 32,
      lastMaintenance: '2023-12-20',
      nextMaintenance: '2024-01-20',
      totalDistance: 78210,
      avgFuelConsumption: 4.5
    },
    {
      id: 5,
      name: 'Van-01',
      type: 'van',
      licensePlate: 'TN-05-IJ-7890',
      model: 'Marazzo',
      year: 2022,
      driver: 'JOEL',
      status: 'inactive',
      location: 'Kolkata Depot',
      speed: 0,
      fuelLevel: 100,
      lastMaintenance: '2024-01-12',
      nextMaintenance: '2024-02-12',
      totalDistance: 25430,
      avgFuelConsumption: 4.0
    }
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);

  const filteredVehicles = vehicles.filter(vehicle => {
    const searchLower = searchQuery.toLowerCase();
    const driverStr = (vehicle.driver?.name || vehicle.driver || '').toLowerCase();

    if (searchQuery && !vehicle.name.toLowerCase().includes(searchLower) &&
        !vehicle.licensePlate.toLowerCase().includes(searchLower) &&
        !driverStr.includes(searchLower)) {
      return false;
    }
    if (statusFilter !== 'all' && vehicle.status !== statusFilter) {
      return false;
    }
    return true;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#4CAF50';
      case 'idle': return '#FFC107';
      case 'maintenance': return '#FF5722';
      case 'inactive': return '#9E9E9E';
      default: return '#757575';
    }
  };

  const getVehicleIcon = (type) => {
    switch (type) {
      case 'truck': return '🚚';
      case 'van': return '🚐';
      case 'car': return '🚗';
      default: return '🚙';
    }
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this vehicle?')) {
      setVehicles(vehicles.filter(v => v.id !== id));
      if (selectedVehicle?.id === id) {
        setSelectedVehicle(null);
      }
    }
  };

  const handleEdit = (vehicle) => {
    setEditingVehicle({ ...vehicle });
    setShowEditModal(true);
  };

  const handleSaveEdit = () => {
    setVehicles(vehicles.map(v => 
      v.id === editingVehicle.id ? editingVehicle : v
    ));
    setShowEditModal(false);
    setEditingVehicle(null);
  };

  const AddVehicleModal = () => (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h3>Add New Vehicle</h3>
          <button className="close-btn" onClick={() => setShowAddModal(false)}>×</button>
        </div>
        <div className="modal-body">
          <div className="form-grid">
            <div className="form-group">
              <label>Vehicle Name *</label>
              <input type="text" placeholder="e.g., Truck-01" />
            </div>
            <div className="form-group">
              <label>Type *</label>
              <select>
                <option value="truck">Truck</option>
                <option value="van">Van</option>
                <option value="car">Car</option>
              </select>
            </div>
            <div className="form-group">
              <label>License Plate *</label>
              <input type="text" placeholder="e.g., MH-01-AB-1234" />
            </div>
            <div className="form-group">
              <label>Model *</label>
              <input type="text" placeholder="e.g., Tata 1613" />
            </div>
            <div className="form-group">
              <label>Year *</label>
              <input type="number" placeholder="2023" min="2000" max="2024" />
            </div>
            <div className="form-group">
              <label>Driver</label>
              <input type="text" placeholder="Driver name" />
            </div>
            <div className="form-group">
              <label>Status *</label>
              <select>
                <option value="active">Active</option>
                <option value="idle">Idle</option>
                <option value="maintenance">Maintenance</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-cancel" onClick={() => setShowAddModal(false)}>Cancel</button>
          <button className="btn-save">Save Vehicle</button>
        </div>
      </div>
    </div>
  );

  const EditVehicleModal = () => (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h3>Edit Vehicle</h3>
          <button className="close-btn" onClick={() => setShowEditModal(false)}>×</button>
        </div>
        <div className="modal-body">
          {editingVehicle && (
            <div className="form-grid">
              <div className="form-group">
                <label>Vehicle Name *</label>
                <input 
                  type="text" 
                  value={editingVehicle.name}
                  onChange={(e) => setEditingVehicle({...editingVehicle, name: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Type *</label>
                <select 
                  value={editingVehicle.type}
                  onChange={(e) => setEditingVehicle({...editingVehicle, type: e.target.value})}
                >
                  <option value="truck">Truck</option>
                  <option value="van">Van</option>
                  <option value="car">Car</option>
                </select>
              </div>
              <div className="form-group">
                <label>License Plate *</label>
                <input 
                  type="text" 
                  value={editingVehicle.licensePlate}
                  onChange={(e) => setEditingVehicle({...editingVehicle, licensePlate: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Model *</label>
                <input 
                  type="text" 
                  value={editingVehicle.model}
                  onChange={(e) => setEditingVehicle({...editingVehicle, model: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Year *</label>
                <input 
                  type="number" 
                  value={editingVehicle.year}
                  onChange={(e) => setEditingVehicle({...editingVehicle, year: parseInt(e.target.value)})}
                  min="2000" 
                  max="2024" 
                />
              </div>
              <div className="form-group">
                <label>Driver</label>
                <input 
                  type="text" 
                  value={editingVehicle.driver?.name || editingVehicle.driver || ''}
                  onChange={(e) => setEditingVehicle({...editingVehicle, driver: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Status *</label>
                <select 
                  value={editingVehicle.status}
                  onChange={(e) => setEditingVehicle({...editingVehicle, status: e.target.value})}
                >
                  <option value="active">Active</option>
                  <option value="idle">Idle</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn-cancel" onClick={() => setShowEditModal(false)}>Cancel</button>
          <button className="btn-save" onClick={handleSaveEdit}>Save Changes</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="vehicles">
      <div className="vehicles-header">
        <h1>Vehicle Management</h1>
        <button className="add-btn" onClick={() => setShowAddModal(true)}>
          <FiPlus />
          <span>Add Vehicle</span>
        </button>
      </div>

      <div className="filters-section">
        <div className="search-box">
          <FiSearch />
          <input
            type="text"
            placeholder="Search vehicles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <FiFilter />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="idle">Idle</option>
            <option value="maintenance">Maintenance</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      <div className="vehicles-content">
        <div className="vehicles-list">
          <div className="list-header">
            <h3>All Vehicles ({filteredVehicles.length})</h3>
          </div>
          <div className="vehicles-container">
            {filteredVehicles.map(vehicle => (
              <div
                key={vehicle.id}
                className={`vehicle-card ${selectedVehicle?.id === vehicle.id ? 'selected' : ''}`}
                onClick={() => setSelectedVehicle(vehicle)}
              >
                <div className="vehicle-header">
                  <div className="vehicle-icon">
                    {getVehicleIcon(vehicle.type)}
                  </div>
                  <div className="vehicle-info">
                    <h4>{vehicle.name}</h4>
                    <p className="license">{vehicle.licensePlate}</p>
                    <div className="status-indicator">
                      <span 
                        className="status-dot"
                        style={{ backgroundColor: getStatusColor(vehicle.status) }}
                      ></span>
                      <span className="status-text">{vehicle.status}</span>
                    </div>
                  </div>
                  <div className="vehicle-actions">
                    <button 
                      className="action-btn edit"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit(vehicle);
                      }}
                    >
                      <FiEdit2 />
                    </button>
                    <button 
                      className="action-btn delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(vehicle.id);
                      }}
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
                
                <div className="vehicle-details">
                  <div className="detail-row">
                    <span className="label">Model:</span>
                    <span className="value">{vehicle.model} ({vehicle.year})</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Driver:</span>
                    <span className="value">{vehicle.driver?.name || vehicle.driver || 'Not assigned'}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Location:</span>
                    <span className="value">
                      <FiMapPin /> {vehicle.location}
                    </span>
                  </div>
                  {vehicle.status === 'active' && (
                    <div className="detail-row">
                      <span className="label">Speed:</span>
                      <span className="value">
                        <FiActivity /> {vehicle.speed} km/h
                      </span>
                    </div>
                  )}
                </div>
                
                <div className="vehicle-stats">
                  <div className="stat">
                    <div className="stat-label">Fuel</div>
                    <div className="stat-value">{vehicle.fuelLevel}%</div>
                    <div className="stat-bar">
                      <div 
                        className="stat-fill"
                        style={{ width: `${vehicle.fuelLevel}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="stat">
                    <div className="stat-label">Distance</div>
                    <div className="stat-value">{(vehicle.totalDistance / 1000).toFixed(0)}K km</div>
                  </div>
                  <div className="stat">
                    <div className="stat-label">Next Service</div>
                    <div className="stat-value">
                      <FiClock /> {vehicle.nextMaintenance}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="vehicle-details-panel">
          {selectedVehicle ? (
            <div className="details-card">
              <div className="details-header">
                <div className="vehicle-title">
                  <div className="vehicle-icon-large">
                    {getVehicleIcon(selectedVehicle.type)}
                  </div>
                  <div>
                    <h3>{selectedVehicle.name}</h3>
                    <p className="license-plate">{selectedVehicle.licensePlate}</p>
                  </div>
                </div>
                <div 
                  className="status-tag"
                  style={{ backgroundColor: getStatusColor(selectedVehicle.status) }}
                >
                  {selectedVehicle.status.toUpperCase()}
                </div>
              </div>
              
              <div className="details-content">
                <div className="section">
                  <h4>Basic Information</h4>
                  <div className="info-grid">
                    <div className="info-item">
                      <span className="label">Vehicle Type</span>
                      <span className="value">{selectedVehicle.type.toUpperCase()}</span>
                    </div>
                    <div className="info-item">
                      <span className="label">Model</span>
                      <span className="value">{selectedVehicle.model}</span>
                    </div>
                    <div className="info-item">
                      <span className="label">Year</span>
                      <span className="value">{selectedVehicle.year}</span>
                    </div>
                    <div className="info-item">
                      <span className="label">Driver</span>
                      <span className="value">{selectedVehicle.driver?.name || selectedVehicle.driver || 'Not assigned'}</span>
                    </div>
                  </div>
                </div>
                
                <div className="section">
                  <h4>Current Status</h4>
                  <div className="status-grid">
                    <div className="status-item">
                      <div className="label">Location</div>
                      <div className="value">
                        <FiMapPin /> {selectedVehicle.location}
                      </div>
                    </div>
                    {selectedVehicle.speed > 0 && (
                      <div className="status-item">
                        <div className="label">Current Speed</div>
                        <div className="value">{selectedVehicle.speed} km/h</div>
                      </div>
                    )}
                    <div className="status-item">
                      <div className="label">Fuel Level</div>
                      <div className="value">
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
                    </div>
                  </div>
                </div>
                
                <div className="section">
                  <h4>Maintenance</h4>
                  <div className="maintenance-grid">
                    <div className="maintenance-item">
                      <div className="label">Last Maintenance</div>
                      <div className="value">{selectedVehicle.lastMaintenance}</div>
                    </div>
                    <div className="maintenance-item">
                      <div className="label">Next Maintenance</div>
                      <div className="value highlight">{selectedVehicle.nextMaintenance}</div>
                    </div>
                  </div>
                </div>
                
                <div className="section">
                  <h4>Statistics</h4>
                  <div className="stats-grid">
                    <div className="stat-item">
                      <div className="label">Total Distance</div>
                      <div className="value">{selectedVehicle.totalDistance.toLocaleString()} km</div>
                    </div>
                    <div className="stat-item">
                      <div className="label">Avg Fuel Consumption</div>
                      <div className="value">{selectedVehicle.avgFuelConsumption} km/L</div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="details-actions">
                <button className="action-btn primary">
                  <FiEdit2 />
                  <span>Edit Vehicle</span>
                </button>
                <button className="action-btn secondary">
                  <FiActivity />
                  <span>View History</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="empty-state">
              <FiTruck />
              <h4>Select a vehicle to view details</h4>
              <p>Click on any vehicle from the list to see detailed information</p>
            </div>
          )}
        </div>
      </div>

      {showAddModal && <AddVehicleModal />}
      {showEditModal && <EditVehicleModal />}
    </div>
  );
};

export default Vehicles;
