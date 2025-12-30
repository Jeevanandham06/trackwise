import { useState, useEffect, useCallback, useRef } from 'react';
import { alertService } from '../services/alertService';
import { useVehicles } from './useVehicles';
import { ALERT_TYPES } from '../context/VehicleContext';

export const useAlerts = (options = {}) => {
  const {
    autoCheckInterval = 60000, // Check for new alerts every minute
    maxAlerts = 100, // Maximum number of alerts to keep
    enableNotifications = true, // Enable browser notifications
    enableSounds = true, // Enable alert sounds
    alertThresholds = { // Default thresholds
      speed: 80,
      fuel: 20,
      maintenanceDays: 7
    }
  } = options;

  const [alerts, setAlerts] = useState([]);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    unread: 0,
    high: 0,
    medium: 0,
    low: 0,
    info: 0,
    today: 0,
    byType: {}
  });
  const [filters, setFilters] = useState({
    severity: 'all',
    type: 'all',
    status: 'all',
    vehicle: 'all',
    dateRange: null,
    search: ''
  });

  const { vehicles } = useVehicles();
  const checkIntervalRef = useRef(null);
  const lastAlertCheckRef = useRef(new Date());

  // Update statistics
  const updateStats = useCallback((alertsData) => {
    const stats = alertService.getAlertStats(alertsData);
    
    // Calculate by-type stats
    const byType = {};
    Object.values(ALERT_TYPES).forEach(type => {
      byType[type] = alertsData.filter(alert => alert.type === type).length;
    });
    
    setStats(prev => ({
      ...stats,
      byType
    }));
  }, []);

  // Truncate alerts if exceeding maximum
  const truncateAlerts = useCallback((alertsList) => {
    if (alertsList.length > maxAlerts) {
      return alertsList.slice(0, maxAlerts);
    }
    return alertsList;
  }, [maxAlerts]);

  // Create a new alert
  const createAlert = useCallback(async (alertData, options = {}) => {
    const { 
      notify = enableNotifications, 
      playSound = enableSounds, 
      persist = true 
    } = options;

    try {
      setLoading(true);
      
      // Generate alert using alert service
      const alert = alertService.generateAlert(alertData.type, {
        ...alertData,
        timestamp: new Date().toISOString(),
        id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      });

      setAlerts(prev => {
        const newAlerts = [alert, ...prev];
        const truncated = truncateAlerts(newAlerts);
        updateStats(truncated);
        return truncated;
      });

      // Browser notification
      if (notify && enableNotifications) {
        alertService.sendBrowserNotification(alert);
      }

      // Play alert sound
      if (playSound && enableSounds) {
        alertService.playAlertSound(alert.severity);
      }

      // Persist to storage if enabled
      if (persist) {
        try {
          await alertService.saveAlert(alert);
        } catch (storageError) {
          console.warn('Failed to persist alert to storage:', storageError);
        }
      }

      setError(null);
      return alert;
    } catch (err) {
      setError('Failed to create alert');
      console.error('Error creating alert:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [enableNotifications, enableSounds, truncateAlerts, updateStats]);

  // Update alert status
  const updateAlertStatus = useCallback(async (id, updates) => {
    try {
      setLoading(true);
      
      setAlerts(prev => prev.map(alert => {
        if (alert.id === id) {
          const updatedAlert = { 
            ...alert, 
            ...updates,
            updatedAt: new Date().toISOString()
          };
          
          // If updating status, also mark as read
          if (updates.status && updates.status !== 'unread') {
            updatedAlert.readAt = updatedAlert.readAt || new Date().toISOString();
          }
          
          return updatedAlert;
        }
        return alert;
      }));

      if (selectedAlert?.id === id) {
        setSelectedAlert(prev => ({ ...prev, ...updates }));
      }

      // Update storage
      try {
        await alertService.updateAlert(id, updates);
      } catch (storageError) {
        console.warn('Failed to update alert in storage:', storageError);
      }

      updateStats(alerts.map(alert => alert.id === id ? { ...alert, ...updates } : alert));
      setError(null);
    } catch (err) {
      setError('Failed to update alert status');
      console.error('Error updating alert status:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [alerts, selectedAlert, updateStats]);

  // Mark alert as read
  const markAsRead = useCallback(async (id) => {
    return updateAlertStatus(id, { 
      status: 'read',
      readAt: new Date().toISOString()
    });
  }, [updateAlertStatus]);

  // Mark alert as resolved
  const markAsResolved = useCallback(async (id) => {
    return updateAlertStatus(id, { 
      status: 'resolved',
      resolvedAt: new Date().toISOString()
    });
  }, [updateAlertStatus]);

  // Acknowledge alert
  const acknowledgeAlert = useCallback(async (id) => {
    return updateAlertStatus(id, { 
      acknowledged: true,
      acknowledgedAt: new Date().toISOString()
    });
  }, [updateAlertStatus]);

  // Delete alert
  const deleteAlert = useCallback(async (id, options = {}) => {
    const { permanent = false } = options;
    
    try {
      setLoading(true);
      
      if (permanent) {
        setAlerts(prev => {
          const newAlerts = prev.filter(alert => alert.id !== id);
          updateStats(newAlerts);
          return newAlerts;
        });
        
        // Delete from storage
        try {
          await alertService.deleteAlert(id);
        } catch (storageError) {
          console.warn('Failed to delete alert from storage:', storageError);
        }
      } else {
        // Soft delete (mark as archived)
        return updateAlertStatus(id, { archived: true });
      }

      if (selectedAlert?.id === id) {
        setSelectedAlert(null);
      }
      
      setError(null);
    } catch (err) {
      setError('Failed to delete alert');
      console.error('Error deleting alert:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [updateAlertStatus, selectedAlert, updateStats]);

  // Mark all as read
  const markAllAsRead = useCallback(async () => {
    try {
      setLoading(true);
      const now = new Date().toISOString();
      
      const updatedAlerts = alerts.map(alert => ({
        ...alert,
        status: alert.status === 'unread' ? 'read' : alert.status,
        readAt: alert.status === 'unread' ? now : alert.readAt
      }));
      
      setAlerts(updatedAlerts);
      updateStats(updatedAlerts);
      
      // Update storage
      try {
        await alertService.markAllAsRead();
      } catch (storageError) {
        console.warn('Failed to mark all as read in storage:', storageError);
      }
      
      setError(null);
    } catch (err) {
      setError('Failed to mark all as read');
      console.error('Error marking all as read:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [alerts, updateStats]);

  // Bulk update alerts
  const bulkUpdateAlerts = useCallback(async (alertIds, updates) => {
    try {
      setLoading(true);
      
      setAlerts(prev => prev.map(alert => {
        if (alertIds.includes(alert.id)) {
          return { ...alert, ...updates };
        }
        return alert;
      }));

      // Update storage
      try {
        await alertService.bulkUpdateAlerts(alertIds, updates);
      } catch (storageError) {
        console.warn('Failed to bulk update alerts in storage:', storageError);
      }

      updateStats(alerts.map(alert => 
        alertIds.includes(alert.id) ? { ...alert, ...updates } : alert
      ));
      setError(null);
    } catch (err) {
      setError('Failed to bulk update alerts');
      console.error('Error bulk updating alerts:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [alerts, updateStats]);

  // Filter alerts
  const filterAlerts = useCallback((customFilters = {}) => {
    const activeFilters = { ...filters, ...customFilters };
    return alertService.filterAlerts(alerts, activeFilters);
  }, [alerts, filters]);

  // Sort alerts
  const sortAlerts = useCallback((alertList, sortBy = 'timestamp', sortOrder = 'desc') => {
    return alertService.sortAlerts(alertList, sortBy, sortOrder);
  }, []);

  // Search alerts
  const searchAlerts = useCallback((query) => {
    return alertService.searchAlerts(alerts, query);
  }, [alerts]);

  // Get alert by ID
  const getAlertById = useCallback((id) => {
    return alerts.find(alert => alert.id === id);
  }, [alerts]);

  // Get unread alerts
  const getUnreadAlerts = useCallback(() => {
    return alerts.filter(alert => alert.status === 'unread');
  }, [alerts]);

  // Get alerts by severity
  const getAlertsBySeverity = useCallback((severity) => {
    return alerts.filter(alert => alert.severity === severity);
  }, [alerts]);

  // Get alerts by vehicle
  const getAlertsByVehicle = useCallback((vehicleId) => {
    return alerts.filter(alert => alert.vehicleId === vehicleId);
  }, [alerts]);

  // Get alerts by type
  const getAlertsByType = useCallback((type) => {
    return alerts.filter(alert => alert.type === type);
  }, [alerts]);

  // Get recent alerts (last 24 hours)
  const getRecentAlerts = useCallback((hours = 24) => {
    const cutoff = new Date();
    cutoff.setHours(cutoff.getHours() - hours);
    
    return alerts.filter(alert => new Date(alert.timestamp) > cutoff);
  }, [alerts]);

  // Format alert for display
  const formatAlert = useCallback((alert) => {
    return alertService.formatAlert(alert);
  }, []);

  // Check for vehicle-based alerts
  const checkVehicleAlerts = useCallback((vehicle) => {
    const newAlerts = [];
    const vehicleId = vehicle.id;

    // Check speed violations
    if (vehicle.speed > alertThresholds.speed) {
      const existingAlert = alerts.find(a => 
        a.vehicleId === vehicleId && 
        a.type === ALERT_TYPES.SPEED && 
        !a.resolved
      );
      
      if (!existingAlert) {
        const alert = alertService.checkSpeedViolation(vehicle, alertThresholds.speed);
        if (alert) {
          alert.vehicleId = vehicleId;
          newAlerts.push(alert);
        }
      }
    }

    // Check fuel level
    if (vehicle.fuelLevel < alertThresholds.fuel) {
      const existingAlert = alerts.find(a => 
        a.vehicleId === vehicleId && 
        a.type === ALERT_TYPES.FUEL && 
        !a.resolved
      );
      
      if (!existingAlert) {
        const alert = alertService.checkFuelLevel(vehicle, alertThresholds.fuel);
        if (alert) {
          alert.vehicleId = vehicleId;
          newAlerts.push(alert);
        }
      }
    }

    // Check maintenance
    if (vehicle.nextMaintenance) {
      const daysUntilMaintenance = Math.ceil(
        (new Date(vehicle.nextMaintenance) - new Date()) / (1000 * 60 * 60 * 24)
      );
      
      if (daysUntilMaintenance <= alertThresholds.maintenanceDays) {
        const existingAlert = alerts.find(a => 
          a.vehicleId === vehicleId && 
          a.type === ALERT_TYPES.MAINTENANCE && 
          !a.resolved
        );
        
        if (!existingAlert) {
          const alert = alertService.checkMaintenance(vehicle, daysUntilMaintenance);
          if (alert) {
            alert.vehicleId = vehicleId;
            newAlerts.push(alert);
          }
        }
      }
    }

    // Check geo-fence violations (if implemented)
    if (vehicle.currentLocation) {
      // This would require geo-fence configuration
      // const alert = alertService.checkGeoFence(vehicle, geoFences);
      // if (alert) newAlerts.push(alert);
    }

    return newAlerts;
  }, [alerts, alertThresholds]);

  // Check for new alerts based on vehicles
  const checkForNewAlerts = useCallback(async () => {
    if (!vehicles.length) return;

    const newAlerts = [];
    const now = new Date();
    lastAlertCheckRef.current = now;

    vehicles.forEach(vehicle => {
      const vehicleAlerts = checkVehicleAlerts(vehicle);
      newAlerts.push(...vehicleAlerts);
    });

    if (newAlerts.length > 0) {
      // Create all new alerts
      const creationPromises = newAlerts.map(alert => 
        createAlert(alert, { notify: true, playSound: true })
      );
      
      await Promise.all(creationPromises);
    }
  }, [vehicles, checkVehicleAlerts, createAlert]);

  // Fetch all alerts
  const fetchAlerts = useCallback(async (customFilters = {}) => {
    try {
      setLoading(true);
      setError(null);
      
      // Try to load from storage first
      let loadedAlerts = [];
      try {
        loadedAlerts = await alertService.loadAlerts();
      } catch (storageError) {
        console.warn('Failed to load alerts from storage:', storageError);
      }

      // If no stored alerts, generate mock alerts for demo
      if (!loadedAlerts.length && vehicles.length) {
        const mockAlerts = [];
        vehicles.forEach(vehicle => {
          const vehicleAlerts = checkVehicleAlerts(vehicle);
          mockAlerts.push(...vehicleAlerts);
        });
        loadedAlerts = mockAlerts;
      }

      // Apply filters
      const filteredAlerts = alertService.filterAlerts(
        loadedAlerts, 
        { ...filters, ...customFilters }
      );

      const truncated = truncateAlerts(filteredAlerts);
      setAlerts(truncated);
      updateStats(truncated);
    } catch (err) {
      setError('Failed to fetch alerts');
      console.error('Error fetching alerts:', err);
    } finally {
      setLoading(false);
    }
  }, [vehicles, filters, checkVehicleAlerts, truncateAlerts, updateStats]);

  // Export alerts
  const exportAlerts = useCallback(async (format = 'json', customFilters = {}) => {
    try {
      const filteredAlerts = filterAlerts(customFilters);
      return alertService.exportAlerts(filteredAlerts, format);
    } catch (err) {
      console.error('Error exporting alerts:', err);
      throw err;
    }
  }, [filterAlerts]);

  // Clear all alerts (with confirmation)
  const clearAllAlerts = useCallback(async () => {
    if (window.confirm('Are you sure you want to clear all alerts? This action cannot be undone.')) {
      try {
        setLoading(true);
        setAlerts([]);
        updateStats([]);
        
        // Clear storage
        try {
          await alertService.clearAlerts();
        } catch (storageError) {
          console.warn('Failed to clear alerts from storage:', storageError);
        }
        
        setError(null);
      } catch (err) {
        setError('Failed to clear alerts');
        console.error('Error clearing alerts:', err);
        throw err;
      } finally {
        setLoading(false);
      }
    }
  }, [updateStats]);

  // Initialize
  useEffect(() => {
    fetchAlerts();
    
    // Request notification permission
    if (enableNotifications && "Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, [fetchAlerts, enableNotifications]);

  // Set up periodic alert checking
  useEffect(() => {
    if (autoCheckInterval > 0) {
      // Clear existing interval
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
      }
      
      // Set new interval
      checkIntervalRef.current = setInterval(() => {
        checkForNewAlerts();
      }, autoCheckInterval);

      return () => {
        if (checkIntervalRef.current) {
          clearInterval(checkIntervalRef.current);
        }
      };
    }
  }, [autoCheckInterval, checkForNewAlerts]);

  // Sync with vehicle updates
  useEffect(() => {
    if (vehicles.length > 0) {
      checkForNewAlerts();
    }
  }, [vehicles, checkForNewAlerts]);

  return {
    // State
    alerts,
    selectedAlert,
    setSelectedAlert,
    loading,
    error,
    stats,
    filters,
    
    // Actions
    setFilters,
    fetchAlerts,
    createAlert,
    updateAlertStatus,
    markAsRead,
    markAsResolved,
    acknowledgeAlert,
    deleteAlert,
    markAllAsRead,
    bulkUpdateAlerts,
    clearAllAlerts,
    
    // Filtering & Sorting
    filterAlerts,
    sortAlerts,
    searchAlerts,
    
    // Getters
    getAlertById,
    getUnreadAlerts,
    getAlertsBySeverity,
    getAlertsByVehicle,
    getAlertsByType,
    getRecentAlerts,
    
    // Utilities
    formatAlert,
    checkForNewAlerts,
    exportAlerts,
    
    // Configuration
    alertThresholds,
    maxAlerts,
    enableNotifications,
    enableSounds
  };
};