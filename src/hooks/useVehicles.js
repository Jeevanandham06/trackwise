import { useState, useEffect, useCallback, useRef } from 'react';
import { vehicleService } from '../services/vehicleService';

// Vehicle status constants
const VEHICLE_STATUS = {
  ACTIVE: 'active',
  IDLE: 'idle',
  MAINTENANCE: 'maintenance',
  INACTIVE: 'inactive',
  OFFLINE: 'offline',
  WARNING: 'warning',
  ALERT: 'alert'
};

export const useVehicles = (options = {}) => {
  const {
    autoRefresh = true,
    refreshInterval = 30000, // 30 seconds
    enableLiveTracking = true,
    liveTrackingInterval = 5000, // 5 seconds
    maxRetries = 3,
    initialLoad = true,
    cacheEnabled = true
  } = options;

  // State
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [isTracking, setIsTracking] = useState(enableLiveTracking);
  const [loading, setLoading] = useState(initialLoad);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    idle: 0,
    maintenance: 0,
    offline: 0,
    totalDistance: 0,
    avgSpeed: 0,
    fuelConsumption: 0
  });
  const [filters, setFilters] = useState({
    status: 'all',
    type: 'all',
    search: '',
    sortBy: 'name',
    sortOrder: 'asc'
  });

  // Refs
  const refreshIntervalRef = useRef(null);
  const liveTrackingIntervalRef = useRef(null);
  const retryCountRef = useRef(0);
  const abortControllerRef = useRef(null);

  // Calculate vehicle statistics
  const calculateStats = useCallback((vehiclesList) => {
    const total = vehiclesList.length;
    const active = vehiclesList.filter(v => v.status === VEHICLE_STATUS.ACTIVE).length;
    const idle = vehiclesList.filter(v => v.status === VEHICLE_STATUS.IDLE).length;
    const maintenance = vehiclesList.filter(v => v.status === VEHICLE_STATUS.MAINTENANCE).length;
    const offline = vehiclesList.filter(v => v.status === VEHICLE_STATUS.OFFLINE).length;
    
    const totalDistance = vehiclesList.reduce((sum, v) => sum + (v.totalDistance || 0), 0);
    const avgSpeed = vehiclesList.length > 0 
      ? vehiclesList.reduce((sum, v) => sum + (v.speed || 0), 0) / vehiclesList.length 
      : 0;
    
    const fuelConsumption = total > 0 
      ? vehiclesList.reduce((sum, v) => sum + (v.avgFuelConsumption || 0), 0) / total 
      : 0;

    return {
      total,
      active,
      idle,
      maintenance,
      offline,
      totalDistance: Math.round(totalDistance),
      avgSpeed: Math.round(avgSpeed),
      fuelConsumption: Math.round(fuelConsumption * 100) / 100
    };
  }, []);

  // Filter and sort vehicles
  const filterAndSortVehicles = useCallback((vehiclesList, filterOptions = filters) => {
    let filtered = vehiclesList;

    // Status filter
    if (filterOptions.status !== 'all') {
      filtered = filtered.filter(v => v.status === filterOptions.status);
    }

    // Type filter
    if (filterOptions.type !== 'all') {
      filtered = filtered.filter(v => v.type === filterOptions.type);
    }

    // Search filter
    if (filterOptions.search) {
      const searchLower = filterOptions.search.toLowerCase();
      filtered = filtered.filter(v => 
        v.name.toLowerCase().includes(searchLower) ||
        v.licensePlate.toLowerCase().includes(searchLower) ||
        v.model.toLowerCase().includes(searchLower) ||
        (v.driver?.name || '').toLowerCase().includes(searchLower)
      );
    }

    // Sorting
    filtered.sort((a, b) => {
      const aValue = a[filterOptions.sortBy] || '';
      const bValue = b[filterOptions.sortBy] || '';
      
      if (filterOptions.sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }, [filters]);

  // Get filtered vehicles
  const getFilteredVehicles = useCallback((customFilters = {}) => {
    const activeFilters = { ...filters, ...customFilters };
    return filterAndSortVehicles(vehicles, activeFilters);
  }, [vehicles, filters, filterAndSortVehicles]);

  // Load vehicles from API
  const loadVehicles = useCallback(async (forceRefresh = false) => {
    // Cancel any pending request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    abortControllerRef.current = new AbortController();

    try {
      setLoading(true);
      setError(null);
      retryCountRef.current = 0;

      let data;
      
      if (cacheEnabled && !forceRefresh) {
        // Try to get from cache first
        data = await vehicleService.getCachedVehicles();
        
        if (!data || data.length === 0) {
          // Cache miss or empty, fetch from API
          data = await vehicleService.getAllVehicles({
            signal: abortControllerRef.current.signal
          });
          
          // Cache the data
          if (cacheEnabled) {
            await vehicleService.cacheVehicles(data);
          }
        }
      } else {
        // Fetch fresh from API
        data = await vehicleService.getAllVehicles({
          signal: abortControllerRef.current.signal
        });
        
        // Cache the data
        if (cacheEnabled) {
          await vehicleService.cacheVehicles(data);
        }
      }

      setVehicles(data);
      
      // Update stats
      const newStats = calculateStats(data);
      setStats(newStats);
      
      // Preserve selected vehicle if it still exists
      if (selectedVehicle) {
        const stillExists = data.some(v => v.id === selectedVehicle.id);
        if (!stillExists && data.length > 0) {
          setSelectedVehicle(data[0]);
        }
      } else if (data.length > 0) {
        setSelectedVehicle(data[0]);
      }
      
      return data;
    } catch (err) {
      if (err.name === 'AbortError') {
        console.log('Vehicle load request aborted');
        return;
      }

      // Retry logic
      if (retryCountRef.current < maxRetries) {
        retryCountRef.current += 1;
        console.log(`Retrying vehicle load (attempt ${retryCountRef.current})`);
        setTimeout(() => loadVehicles(forceRefresh), 2000 * retryCountRef.current);
        return;
      }

      setError('Failed to load vehicles. Please try again.');
      console.error('Error loading vehicles:', err);
      
      // Try to load from cache as fallback
      if (cacheEnabled) {
        try {
          const cachedData = await vehicleService.getCachedVehicles();
          if (cachedData && cachedData.length > 0) {
            setVehicles(cachedData);
            setStats(calculateStats(cachedData));
            console.log('Loaded vehicles from cache');
          }
        } catch (cacheError) {
          console.error('Failed to load from cache:', cacheError);
        }
      }
    } finally {
      setLoading(false);
      abortControllerRef.current = null;
    }
  }, [cacheEnabled, selectedVehicle, calculateStats, maxRetries]);

  // Select a vehicle
  const selectVehicle = useCallback((vehicle) => {
    if (!vehicle) {
      setSelectedVehicle(null);
      return;
    }

    // Find the full vehicle object from current vehicles
    const fullVehicle = vehicles.find(v => v.id === vehicle.id) || vehicle;
    setSelectedVehicle(fullVehicle);

    // Dispatch custom event for vehicle selection
    const event = new CustomEvent('vehicle-selected', { 
      detail: { vehicle: fullVehicle } 
    });
    window.dispatchEvent(event);
  }, [vehicles]);

  // Update vehicle position
  const updateVehiclePosition = useCallback((vehicleId, newPosition, additionalData = {}) => {
    setVehicles(prev => prev.map(vehicle => {
      if (vehicle.id === vehicleId) {
        const updatedVehicle = {
          ...vehicle,
          currentLocation: newPosition,
          updatedAt: new Date().toISOString(),
          lastLocationUpdate: new Date().toISOString(),
          ...additionalData
        };

        // Update selected vehicle if it's the one being updated
        if (selectedVehicle?.id === vehicleId) {
          setSelectedVehicle(updatedVehicle);
        }

        return updatedVehicle;
      }
      return vehicle;
    }));
  }, [selectedVehicle]);

  // Add a new vehicle
  const addVehicle = useCallback(async (vehicleData) => {
    try {
      setLoading(true);
      setError(null);

      const newVehicle = await vehicleService.addVehicle(vehicleData);
      
      setVehicles(prev => {
        const updated = [...prev, newVehicle];
        setStats(calculateStats(updated));
        return updated;
      });

      // Auto-select the new vehicle
      selectVehicle(newVehicle);

      // Invalidate cache
      if (cacheEnabled) {
        await vehicleService.invalidateCache();
      }

      return newVehicle;
    } catch (err) {
      setError('Failed to add vehicle. Please check the data and try again.');
      console.error('Error adding vehicle:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [cacheEnabled, calculateStats, selectVehicle]);

  // Update vehicle details
  const updateVehicle = useCallback(async (vehicleId, updates, options = {}) => {
    const { 
      optimistic = true, 
      notify = true,
      persist = true 
    } = options;

    try {
      setError(null);
      
      let updatedVehicle;

      // Optimistic update
      if (optimistic) {
        setVehicles(prev => prev.map(vehicle => {
          if (vehicle.id === vehicleId) {
            const optimisticVehicle = { ...vehicle, ...updates };
            
            // Update selected vehicle if it's the one being updated
            if (selectedVehicle?.id === vehicleId) {
              setSelectedVehicle(optimisticVehicle);
            }
            
            return optimisticVehicle;
          }
          return vehicle;
        }));
      }

      // Persist to API if needed
      if (persist) {
        updatedVehicle = await vehicleService.updateVehicle(vehicleId, updates);
      } else {
        updatedVehicle = { id: vehicleId, ...updates };
      }

      // Update with actual data from API (if optimistic update was done)
      if (persist && optimistic) {
        setVehicles(prev => prev.map(vehicle => 
          vehicle.id === vehicleId ? { ...vehicle, ...updatedVehicle } : vehicle
        ));

        if (selectedVehicle?.id === vehicleId) {
          setSelectedVehicle(prev => ({ ...prev, ...updatedVehicle }));
        }
      }

      // Invalidate cache
      if (cacheEnabled) {
        await vehicleService.invalidateCache();
      }

      // Notify about update
      if (notify) {
        const event = new CustomEvent('vehicle-updated', { 
          detail: { vehicleId, updates } 
        });
        window.dispatchEvent(event);
      }

      return updatedVehicle;
    } catch (err) {
      setError('Failed to update vehicle. Please try again.');
      console.error('Error updating vehicle:', err);
      
      // Revert optimistic update on error
      if (optimistic && persist) {
        await loadVehicles(true);
      }
      
      throw err;
    }
  }, [cacheEnabled, selectedVehicle, loadVehicles]);

  // Delete a vehicle
  const deleteVehicle = useCallback(async (vehicleId, options = {}) => {
    const { 
      confirm = true, 
      softDelete = false 
    } = options;

    if (confirm && !window.confirm('Are you sure you want to delete this vehicle?')) {
      return false;
    }

    try {
      setLoading(true);
      setError(null);

      if (softDelete) {
        // Soft delete (mark as inactive)
        await updateVehicle(vehicleId, { status: VEHICLE_STATUS.INACTIVE });
      } else {
        // Hard delete
        await vehicleService.deleteVehicle(vehicleId);
        
        setVehicles(prev => {
          const updated = prev.filter(v => v.id !== vehicleId);
          setStats(calculateStats(updated));
          
          // Update selected vehicle
          if (selectedVehicle?.id === vehicleId) {
            setSelectedVehicle(updated[0] || null);
          }
          
          return updated;
        });
      }

      // Invalidate cache
      if (cacheEnabled) {
        await vehicleService.invalidateCache();
      }

      // Notify about deletion
      const event = new CustomEvent('vehicle-deleted', { 
        detail: { vehicleId, softDelete } 
      });
      window.dispatchEvent(event);

      return true;
    } catch (err) {
      setError('Failed to delete vehicle. Please try again.');
      console.error('Error deleting vehicle:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [cacheEnabled, selectedVehicle, calculateStats, updateVehicle]);

  // Refresh vehicle positions
  const refreshVehiclePositions = useCallback(async (options = {}) => {
    const { 
      force = false,
      silent = false 
    } = options;

    try {
      if (!silent) {
        setLoading(true);
      }

      const livePositions = await vehicleService.getLivePositions({ force });
      
      setVehicles(prev => prev.map(vehicle => {
        const liveData = livePositions.find(v => v.id === vehicle.id);
        if (liveData) {
          const updatedVehicle = {
            ...vehicle,
            currentLocation: liveData.location,
            speed: liveData.speed,
            fuelLevel: liveData.fuelLevel,
            status: liveData.status || vehicle.status,
            updatedAt: liveData.timestamp,
            lastLocationUpdate: new Date().toISOString()
          };

          // Update selected vehicle if it's the one being updated
          if (selectedVehicle?.id === vehicle.id) {
            setSelectedVehicle(updatedVehicle);
          }

          return updatedVehicle;
        }
        return vehicle;
      }));

      // Update stats
      setStats(prev => ({
        ...prev,
        updatedAt: new Date().toISOString()
      }));

      // Notify about position refresh
      const event = new CustomEvent('vehicle-positions-refreshed', { 
        detail: { count: livePositions.length } 
      });
      window.dispatchEvent(event);

      return livePositions;
    } catch (err) {
      if (!silent) {
        setError('Failed to refresh vehicle positions');
        console.error('Error refreshing positions:', err);
      }
      throw err;
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, [selectedVehicle]);

  // Toggle live tracking
  const toggleTracking = useCallback((enabled) => {
    const newState = enabled !== undefined ? enabled : !isTracking;
    setIsTracking(newState);
    
    const event = new CustomEvent('vehicle-tracking-toggled', { 
      detail: { enabled: newState } 
    });
    window.dispatchEvent(event);
    
    return newState;
  }, [isTracking]);

  // Get vehicle by ID
  const getVehicleById = useCallback((id) => {
    return vehicles.find(v => v.id === id);
  }, [vehicles]);

  // Get vehicles by status
  const getVehiclesByStatus = useCallback((status) => {
    return vehicles.filter(v => v.status === status);
  }, [vehicles]);

  // Get active vehicles
  const getActiveVehicles = useCallback(() => {
    return getVehiclesByStatus(VEHICLE_STATUS.ACTIVE);
  }, [getVehiclesByStatus]);

  // Export vehicles data
  const exportVehicles = useCallback(async (format = 'json') => {
    try {
      const data = await vehicleService.exportVehicles(format);
      
      if (format === 'json') {
        const dataStr = JSON.stringify(data, null, 2);
        const dataUri = `data:application/json;charset=utf-8,${encodeURIComponent(dataStr)}`;
        
        const link = document.createElement('a');
        link.setAttribute('href', dataUri);
        link.setAttribute('download', `vehicles-export-${new Date().toISOString().split('T')[0]}.json`);
        link.click();
      } else if (format === 'csv') {
        // CSV export would be handled by vehicleService
        console.log('CSV export:', data);
      }
      
      return data;
    } catch (err) {
      setError('Failed to export vehicles data');
      console.error('Error exporting vehicles:', err);
      throw err;
    }
  }, []);

  // Initialize
  useEffect(() => {
    if (initialLoad) {
      loadVehicles();
    }

    return () => {
      // Cleanup intervals
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
      if (liveTrackingIntervalRef.current) {
        clearInterval(liveTrackingIntervalRef.current);
      }
      
      // Abort any pending requests
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [initialLoad, loadVehicles]);

  // Set up refresh interval
  useEffect(() => {
    if (autoRefresh && refreshInterval > 0) {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
      
      refreshIntervalRef.current = setInterval(() => {
        loadVehicles();
      }, refreshInterval);

      return () => {
        if (refreshIntervalRef.current) {
          clearInterval(refreshIntervalRef.current);
        }
      };
    }
  }, [autoRefresh, refreshInterval, loadVehicles]);

  // Set up live tracking interval
  useEffect(() => {
    if (isTracking && liveTrackingInterval > 0) {
      if (liveTrackingIntervalRef.current) {
        clearInterval(liveTrackingIntervalRef.current);
      }
      
      liveTrackingIntervalRef.current = setInterval(() => {
        refreshVehiclePositions({ silent: true });
      }, liveTrackingInterval);

      return () => {
        if (liveTrackingIntervalRef.current) {
          clearInterval(liveTrackingIntervalRef.current);
        }
      };
    }
  }, [isTracking, liveTrackingInterval, refreshVehiclePositions]);

  return {
    // State
    vehicles,
    selectedVehicle,
    isTracking,
    loading,
    error,
    stats,
    filters,
    
    // Actions
    setFilters,
    loadVehicles,
    selectVehicle,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    updateVehiclePosition,
    refreshVehiclePositions,
    toggleTracking,
    
    // Getters
    getFilteredVehicles,
    getVehicleById,
    getVehiclesByStatus,
    getActiveVehicles,
    
    // Utilities
    exportVehicles,
    
    // Constants
    VEHICLE_STATUS,
    
    // Configuration
    autoRefresh,
    refreshInterval,
    enableLiveTracking,
    liveTrackingInterval
  };
};

// Default export
export default useVehicles;