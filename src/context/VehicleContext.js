import React, { createContext, useState, useContext, useEffect, useCallback, useMemo, useRef } from 'react';

const VehicleContext = createContext();

// Vehicle status constants
export const VEHICLE_STATUS = {
  ACTIVE: 'active',
  IDLE: 'idle',
  MAINTENANCE: 'maintenance',
  INACTIVE: 'inactive',
  OFFLINE: 'offline',
  WARNING: 'warning',
  ALERT: 'alert'
};

// Alert severity constants
export const ALERT_SEVERITY = {
  INFO: 'info',
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical'
};

// Alert types
export const ALERT_TYPES = {
  SPEED: 'speed',
  FUEL: 'fuel',
  GEO_FENCE: 'geo_fence',
  MAINTENANCE: 'maintenance',
  IGNITION: 'ignition',
  HARD_ACCELERATION: 'hard_acceleration',
  HARD_BRAKING: 'hard_braking',
  ENGINE_FAULT: 'engine_fault',
  TIRE_PRESSURE: 'tire_pressure',
  BATTERY: 'battery'
};

// Mock initial data
const mockVehicles = [
  {
    id: 'VH-001',
    name: 'Truck-01',
    type: 'truck',
    licensePlate: 'MH-01-AB-1234',
    model: 'Tata 1613',
    manufacturer: 'Tata Motors',
    year: 2022,
    color: '#3B82F6',
    driver: {
      id: 'DR-001',
      name: 'John Doe',
      license: 'DL1234567890',
      phone: '+919876543210',
      status: 'active'
    },
    status: VEHICLE_STATUS.ACTIVE,
    location: 'Mumbai - Pune Expressway',
    speed: 65,
    fuelLevel: 78,
    engineHours: 1245,
    odometer: 45230,
    lastMaintenance: '2024-01-10',
    nextMaintenance: '2024-02-10',
    totalDistance: 45230,
    avgFuelConsumption: 4.2,
    currentLocation: { lat: 19.0760, lng: 72.8777, address: 'Mumbai, Maharashtra' },
    lastUpdate: new Date().toISOString(),
    temperature: 32,
    batteryLevel: 95,
    isMoving: true,
    route: null,
    telemetry: {
      engineTemp: 85,
      oilPressure: 42,
      tirePressure: { frontLeft: 35, frontRight: 34, rearLeft: 38, rearRight: 37 },
      gpsSignal: 'strong',
      networkStrength: 4
    },
    alerts: [],
    permissions: ['tracking', 'reports', 'maintenance']
  },
  {
    id: 'VH-002',
    name: 'Van-02',
    type: 'van',
    licensePlate: 'DL-02-CD-5678',
    model: 'Mahindra Supro',
    manufacturer: 'Mahindra',
    year: 2021,
    color: '#10B981',
    driver: {
      id: 'DR-002',
      name: 'Jane Smith',
      license: 'DL0987654321',
      phone: '+919876543211',
      status: 'active'
    },
    status: VEHICLE_STATUS.IDLE,
    location: 'Delhi NCR',
    speed: 0,
    fuelLevel: 45,
    engineHours: 892,
    odometer: 32150,
    lastMaintenance: '2024-01-05',
    nextMaintenance: '2024-02-05',
    totalDistance: 32150,
    avgFuelConsumption: 3.8,
    currentLocation: { lat: 28.6139, lng: 77.2090, address: 'New Delhi, Delhi' },
    lastUpdate: new Date().toISOString(),
    temperature: 28,
    batteryLevel: 85,
    isMoving: false,
    route: null,
    telemetry: {
      engineTemp: 72,
      oilPressure: 38,
      tirePressure: { frontLeft: 34, frontRight: 34, rearLeft: 36, rearRight: 36 },
      gpsSignal: 'medium',
      networkStrength: 3
    },
    alerts: [],
    permissions: ['tracking', 'reports']
  },
  {
    id: 'VH-003',
    name: 'Car-03',
    type: 'car',
    licensePlate: 'KA-03-EF-9012',
    model: 'Toyota Innova',
    manufacturer: 'Toyota',
    year: 2023,
    color: '#EF4444',
    driver: {
      id: 'DR-003',
      name: 'Mike Johnson',
      license: 'DL1122334455',
      phone: '+919876543212',
      status: 'on_leave'
    },
    status: VEHICLE_STATUS.MAINTENANCE,
    location: 'Toyota Service Center',
    speed: 0,
    fuelLevel: 90,
    engineHours: 420,
    odometer: 12500,
    lastMaintenance: '2024-01-15',
    nextMaintenance: '2024-03-15',
    totalDistance: 12500,
    avgFuelConsumption: 5.1,
    currentLocation: { lat: 12.9716, lng: 77.5946, address: 'Bengaluru, Karnataka' },
    lastUpdate: new Date().toISOString(),
    temperature: 30,
    batteryLevel: 92,
    isMoving: false,
    route: null,
    telemetry: {
      engineTemp: 0,
      oilPressure: 0,
      tirePressure: { frontLeft: 0, frontRight: 0, rearLeft: 0, rearRight: 0 },
      gpsSignal: 'off',
      networkStrength: 0
    },
    alerts: [],
    permissions: ['tracking', 'reports', 'maintenance']
  }
];

const mockAlerts = [
  {
    id: 'ALT-001',
    type: ALERT_TYPES.SPEED,
    severity: ALERT_SEVERITY.HIGH,
    vehicleId: 'VH-001',
    vehicleName: 'Truck-01',
    driverName: 'John Doe',
    title: 'Speed Limit Exceeded',
    description: 'Speed limit exceeded by 25 km/h',
    location: 'Mumbai - Pune Expressway',
    speed: 95,
    speedLimit: 70,
    timestamp: new Date().toISOString(),
    status: 'unread',
    acknowledged: false,
    resolved: false,
    coordinates: { lat: 19.0760, lng: 72.8777 }
  }
];

// Generate mock historical data for a vehicle
const generateMockHistory = (vehicleId, days = 7) => {
  const history = [];
  const now = new Date();
  
  for (let i = days; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    
    history.push({
      id: `${vehicleId}-HIST-${i}`,
      vehicleId,
      date: date.toISOString().split('T')[0],
      distance: Math.floor(Math.random() * 200) + 50,
      fuelUsed: Math.floor(Math.random() * 20) + 10,
      avgSpeed: Math.floor(Math.random() * 60) + 20,
      idleTime: Math.floor(Math.random() * 120),
      drivingTime: Math.floor(Math.random() * 480),
      alerts: Math.floor(Math.random() * 3)
    });
  }
  
  return history;
};

export const useVehicles = () => {
  const context = useContext(VehicleContext);
  if (!context) {
    throw new Error('useVehicles must be used within a VehicleProvider');
  }
  return context;
};

export const VehicleProvider = ({ 
  children, 
  enableMockUpdates = true,
  updateInterval = 5000,
  maxAlerts = 100
}) => {
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [alerts, setAlerts] = useState([]);
  const [history, setHistory] = useState({});
  const [filters, setFilters] = useState({
    status: 'all',
    type: 'all',
    search: ''
  });
  const updateIntervalRef = useRef(null);

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Initialize vehicles
        const initialVehicles = mockVehicles.map(vehicle => ({
          ...vehicle,
          alerts: []
        }));
        
        setVehicles(initialVehicles);
        setAlerts(mockAlerts);
        
        // Generate history for each vehicle
        const initialHistory = {};
        initialVehicles.forEach(vehicle => {
          initialHistory[vehicle.id] = generateMockHistory(vehicle.id);
        });
        setHistory(initialHistory);
        
        // Select first vehicle by default
        if (initialVehicles.length > 0) {
          setSelectedVehicle(initialVehicles[0]);
        }
      } catch (error) {
        console.error('Failed to load vehicle data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();

    return () => {
      if (updateIntervalRef.current) {
        clearInterval(updateIntervalRef.current);
      }
    };
  }, []);



  // Get vehicle by ID
  const getVehicleById = useCallback((id) => {
    return vehicles.find(v => v.id === id);
  }, [vehicles]);

  // Update vehicle
  const updateVehicle = useCallback((id, updates) => {
    setVehicles(prev => prev.map(v => 
      v.id === id ? { ...v, ...updates, lastUpdate: new Date().toISOString() } : v
    ));
    
    // Update selected vehicle if it's the one being updated
    if (selectedVehicle?.id === id) {
      setSelectedVehicle(prev => ({ ...prev, ...updates }));
    }
  }, [selectedVehicle]);

  // Add alert
  const addAlert = useCallback((alertData) => {
    const newAlert = {
      ...alertData,
      id: `ALT-${String(alerts.length + 1).padStart(3, '0')}`,
      timestamp: new Date().toISOString(),
      status: 'unread',
      acknowledged: false,
      resolved: false
    };
    
    setAlerts(prev => {
      const newAlerts = [newAlert, ...prev];
      // Keep only latest alerts up to maxAlerts
      return newAlerts.slice(0, maxAlerts);
    });
    
    // Also add to vehicle's alert history
    if (alertData.vehicleId) {
      const vehicle = getVehicleById(alertData.vehicleId);
      if (vehicle) {
        updateVehicle(vehicle.id, {
          alerts: [...(vehicle.alerts || []), newAlert]
        });
      }
    }
    
    return newAlert;
  }, [alerts.length, getVehicleById, maxAlerts, updateVehicle]);

  // Simulate real-time updates
  useEffect(() => {
    if (!enableMockUpdates) return;

    const simulateUpdate = () => {
      setVehicles(prev => prev.map(vehicle => {
        if (vehicle.status === VEHICLE_STATUS.ACTIVE) {
          // Simulate realistic movement and telemetry updates
          const randomOffset = () => (Math.random() - 0.5) * 0.001;
          const newLat = vehicle.currentLocation.lat + randomOffset();
          const newLng = vehicle.currentLocation.lng + randomOffset();
          const newSpeed = Math.max(0, Math.min(120, vehicle.speed + (Math.random() - 0.5) * 5));
          const fuelConsumption = (newSpeed > 0 ? 0.05 : 0.01) * (1 + Math.random() * 0.2);
          
          // Randomly generate alerts
          const shouldGenerateAlert = Math.random() > 0.9;
          if (shouldGenerateAlert) {
            const alertTypes = Object.values(ALERT_TYPES);
            const alertType = alertTypes[Math.floor(Math.random() * alertTypes.length)];
            addAlert({
              type: alertType,
              severity: ALERT_SEVERITY.MEDIUM,
              vehicleId: vehicle.id,
              vehicleName: vehicle.name,
              driverName: vehicle.driver?.name || vehicle.driver || 'Driver',
              title: `${alertType.replace('_', ' ').toUpperCase()} Alert`,
              description: `Potential issue detected with ${vehicle.name}`,
              location: vehicle.location,
              coordinates: { lat: newLat, lng: newLng }
            });
          }

          return {
            ...vehicle,
            currentLocation: {
              lat: newLat,
              lng: newLng,
              address: vehicle.currentLocation.address // In real app, geocode would update this
            },
            speed: newSpeed,
            fuelLevel: Math.max(5, vehicle.fuelLevel - fuelConsumption),
            odometer: vehicle.odometer + (newSpeed * updateInterval / 3600000),
            lastUpdate: new Date().toISOString(),
            isMoving: newSpeed > 5,
            telemetry: {
              ...vehicle.telemetry,
              engineTemp: Math.max(70, Math.min(110, vehicle.telemetry.engineTemp + (Math.random() - 0.5) * 2)),
              oilPressure: Math.max(30, Math.min(50, vehicle.telemetry.oilPressure + (Math.random() - 0.5))),
              networkStrength: Math.floor(Math.random() * 5)
            }
          };
        }
        return vehicle;
      }));
    };

    // Clear existing interval
    if (updateIntervalRef.current) {
      clearInterval(updateIntervalRef.current);
    }

    // Set new interval
    updateIntervalRef.current = setInterval(simulateUpdate, updateInterval);

    return () => {
      if (updateIntervalRef.current) {
        clearInterval(updateIntervalRef.current);
      }
    };
  }, [enableMockUpdates, updateInterval, addAlert]);

  // Add vehicle
  const addVehicle = useCallback((vehicleData) => {
    const newVehicle = {
      ...vehicleData,
      id: `VH-${String(vehicles.length + 1).padStart(3, '0')}`,
      status: VEHICLE_STATUS.INACTIVE,
      speed: 0,
      fuelLevel: 100,
      engineHours: 0,
      odometer: 0,
      totalDistance: 0,
      avgFuelConsumption: 0,
      currentLocation: { lat: 0, lng: 0, address: 'Unknown' },
      lastUpdate: new Date().toISOString(),
      temperature: 25,
      batteryLevel: 100,
      isMoving: false,
      route: null,
      telemetry: {
        engineTemp: 0,
        oilPressure: 0,
        tirePressure: { frontLeft: 0, frontRight: 0, rearLeft: 0, rearRight: 0 },
        gpsSignal: 'none',
        networkStrength: 0
      },
      alerts: [],
      permissions: ['tracking']
    };
    
    setVehicles(prev => [...prev, newVehicle]);
    
    // Initialize history for new vehicle
    setHistory(prev => ({
      ...prev,
      [newVehicle.id]: generateMockHistory(newVehicle.id)
    }));
    
    return newVehicle;
  }, [vehicles.length]);

  // Delete vehicle
  const deleteVehicle = useCallback((id) => {
    setVehicles(prev => prev.filter(v => v.id !== id));
    
    // Remove from history
    setHistory(prev => {
      const newHistory = { ...prev };
      delete newHistory[id];
      return newHistory;
    });
    
    // Clear alerts for this vehicle
    setAlerts(prev => prev.filter(alert => alert.vehicleId !== id));
    
    // Deselect if selected
    if (selectedVehicle?.id === id) {
      setSelectedVehicle(null);
    }
  }, [selectedVehicle]);



  // Mark alert as read
  const markAlertAsRead = useCallback((id) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === id ? { ...alert, status: 'read' } : alert
    ));
  }, []);

  // Acknowledge alert
  const acknowledgeAlert = useCallback((id) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === id ? { ...alert, acknowledged: true } : alert
    ));
  }, []);

  // Resolve alert
  const resolveAlert = useCallback((id) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === id ? { ...alert, resolved: true, status: 'resolved' } : alert
    ));
  }, []);

  // Get active vehicles
  const getActiveVehicles = useCallback(() => {
    return vehicles.filter(v => v.status === VEHICLE_STATUS.ACTIVE);
  }, [vehicles]);

  // Get vehicle statistics
  const getVehicleStats = useMemo(() => {
    const total = vehicles.length;
    const active = vehicles.filter(v => v.status === VEHICLE_STATUS.ACTIVE).length;
    const idle = vehicles.filter(v => v.status === VEHICLE_STATUS.IDLE).length;
    const maintenance = vehicles.filter(v => v.status === VEHICLE_STATUS.MAINTENANCE).length;
    const inactive = vehicles.filter(v => v.status === VEHICLE_STATUS.INACTIVE).length;
    const offline = vehicles.filter(v => v.status === VEHICLE_STATUS.OFFLINE).length;
    
    const totalDistance = vehicles.reduce((sum, v) => sum + v.totalDistance, 0);
    const totalFuel = vehicles.reduce((sum, v) => sum + v.fuelLevel, 0);
    const avgFuel = total > 0 ? (totalFuel / total).toFixed(1) : 0;
    
    const alertsCount = alerts.filter(a => a.status === 'unread').length;
    const highPriorityAlerts = alerts.filter(a => 
      a.severity === ALERT_SEVERITY.HIGH || a.severity === ALERT_SEVERITY.CRITICAL
    ).length;
    
    return { 
      total, 
      active, 
      idle, 
      maintenance, 
      inactive,
      offline,
      totalDistance: Math.round(totalDistance),
      avgFuel,
      alertsCount,
      highPriorityAlerts
    };
  }, [vehicles, alerts]);

  // Filter vehicles based on criteria
  const getFilteredVehicles = useCallback(() => {
    return vehicles.filter(vehicle => {
      // Status filter
      if (filters.status !== 'all' && vehicle.status !== filters.status) {
        return false;
      }
      
      // Type filter
      if (filters.type !== 'all' && vehicle.type !== filters.type) {
        return false;
      }
      
      // Search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        return (
          vehicle.name.toLowerCase().includes(searchLower) ||
          vehicle.licensePlate.toLowerCase().includes(searchLower) ||
          (vehicle.driver?.name || vehicle.driver || '').toLowerCase().includes(searchLower) ||
          vehicle.model.toLowerCase().includes(searchLower)
        );
      }
      
      return true;
    });
  }, [vehicles, filters]);

  // Get vehicle history
  const getVehicleHistory = useCallback((vehicleId) => {
    return history[vehicleId] || [];
  }, [history]);

  // Add history record
  const addHistoryRecord = useCallback((vehicleId, record) => {
    setHistory(prev => ({
      ...prev,
      [vehicleId]: [...(prev[vehicleId] || []), {
        ...record,
        id: `${vehicleId}-HIST-${Date.now()}`,
        timestamp: new Date().toISOString()
      }]
    }));
  }, []);

  // Get vehicles by status
  const getVehiclesByStatus = useCallback((status) => {
    return vehicles.filter(v => v.status === status);
  }, [vehicles]);

  // Context value
  const contextValue = useMemo(() => ({
    // State
    vehicles,
    selectedVehicle,
    isLoading,
    alerts,
    history,
    filters,
    
    // Actions
    setSelectedVehicle,
    getVehicleById,
    updateVehicle,
    addVehicle,
    deleteVehicle,
    addAlert,
    markAlertAsRead,
    acknowledgeAlert,
    resolveAlert,
    getActiveVehicles,
    getVehicleStats,
    getFilteredVehicles,
    getVehicleHistory,
    addHistoryRecord,
    getVehiclesByStatus,
    setFilters,
    
    // Constants
    VEHICLE_STATUS,
    ALERT_SEVERITY,
    ALERT_TYPES,
    
    // Utilities
    isVehicleMoving: (vehicleId) => {
      const vehicle = getVehicleById(vehicleId);
      return vehicle?.isMoving || false;
    },
    
    getVehicleLocation: (vehicleId) => {
      const vehicle = getVehicleById(vehicleId);
      return vehicle?.currentLocation || null;
    },
    
    getVehicleTelemetry: (vehicleId) => {
      const vehicle = getVehicleById(vehicleId);
      return vehicle?.telemetry || null;
    },
    
    getUnreadAlertsCount: () => {
      return alerts.filter(alert => alert.status === 'unread').length;
    },
    
    getVehicleAlerts: (vehicleId) => {
      return alerts.filter(alert => alert.vehicleId === vehicleId);
    }
  }), [
    vehicles,
    selectedVehicle,
    isLoading,
    alerts,
    history,
    filters,
    getVehicleById,
    updateVehicle,
    addVehicle,
    deleteVehicle,
    addAlert,
    markAlertAsRead,
    acknowledgeAlert,
    resolveAlert,
    getActiveVehicles,
    getVehicleStats,
    getFilteredVehicles,
    getVehicleHistory,
    addHistoryRecord,
    getVehiclesByStatus
  ]);

  return (
    <VehicleContext.Provider value={contextValue}>
      {children}
    </VehicleContext.Provider>
  );
};

// Default export for convenience
export default VehicleContext;