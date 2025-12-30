// services/alertService.js

import { ALERT_SEVERITY, ALERT_TYPES } from '../context/VehicleContext';

class AlertService {
  constructor() {
    this.storageKey = 'vehicle_alerts';
    this.sounds = {
      [ALERT_SEVERITY.LOW]: '/sounds/alert-low.mp3',
      [ALERT_SEVERITY.MEDIUM]: '/sounds/alert-medium.mp3',
      [ALERT_SEVERITY.HIGH]: '/sounds/alert-high.mp3',
      [ALERT_SEVERITY.CRITICAL]: '/sounds/alert-critical.mp3'
    };
  }

  // Generate a new alert
  generateAlert(type, data) {
    const baseAlert = {
      id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      status: 'unread',
      acknowledged: false,
      resolved: false,
      archived: false,
      priority: 'normal',
      ...data
    };

    switch (type) {
      case ALERT_TYPES.SPEED:
        return {
          ...baseAlert,
          type: ALERT_TYPES.SPEED,
          severity: this.getSpeedAlertSeverity(data.speed, data.speedLimit),
          title: `Speed Limit Exceeded - ${data.vehicleName}`,
          description: `${data.vehicleName} exceeded speed limit by ${data.speed - data.speedLimit} km/h`,
          icon: '🚨',
          color: '#EF4444'
        };

      case ALERT_TYPES.FUEL:
        return {
          ...baseAlert,
          type: ALERT_TYPES.FUEL,
          severity: data.fuelLevel < 10 ? ALERT_SEVERITY.HIGH : ALERT_SEVERITY.MEDIUM,
          title: `Low Fuel - ${data.vehicleName}`,
          description: `${data.vehicleName} fuel level is ${data.fuelLevel}%`,
          icon: '⛽',
          color: '#F59E0B'
        };

      case ALERT_TYPES.MAINTENANCE:
        return {
          ...baseAlert,
          type: ALERT_TYPES.MAINTENANCE,
          severity: data.daysLeft <= 3 ? ALERT_SEVERITY.HIGH : ALERT_SEVERITY.MEDIUM,
          title: `Maintenance Due - ${data.vehicleName}`,
          description: `${data.vehicleName} maintenance due in ${data.daysLeft} days`,
          icon: '🔧',
          color: '#8B5CF6'
        };

      case ALERT_TYPES.GEO_FENCE:
        return {
          ...baseAlert,
          type: ALERT_TYPES.GEO_FENCE,
          severity: ALERT_SEVERITY.HIGH,
          title: `Geo-fence Alert - ${data.vehicleName}`,
          description: `${data.vehicleName} exited geo-fence zone`,
          icon: '📍',
          color: '#10B981'
        };

      default:
        return baseAlert;
    }
  }

  // Check for speed violation
  checkSpeedViolation(vehicle, speedLimit) {
    if (vehicle.speed > speedLimit) {
      return this.generateAlert(ALERT_TYPES.SPEED, {
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        driverName: vehicle.driver?.name,
        speed: vehicle.speed,
        speedLimit,
        location: vehicle.location,
        coordinates: vehicle.currentLocation
      });
    }
    return null;
  }

  // Check fuel level
  checkFuelLevel(vehicle, threshold) {
    if (vehicle.fuelLevel < threshold) {
      return this.generateAlert(ALERT_TYPES.FUEL, {
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        driverName: vehicle.driver?.name,
        fuelLevel: vehicle.fuelLevel,
        threshold,
        location: vehicle.location
      });
    }
    return null;
  }

  // Check maintenance
  checkMaintenance(vehicle, daysLeft) {
    if (daysLeft <= 7) { // Alert for maintenance due within 7 days
      return this.generateAlert(ALERT_TYPES.MAINTENANCE, {
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        driverName: vehicle.driver?.name,
        daysLeft,
        nextMaintenance: vehicle.nextMaintenance,
        lastMaintenance: vehicle.lastMaintenance
      });
    }
    return null;
  }

  // Get alert statistics
  getAlertStats(alerts) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const todayAlerts = alerts.filter(alert => {
      const alertDate = new Date(alert.timestamp);
      return alertDate >= today;
    });

    const unread = alerts.filter(a => a.status === 'unread').length;
    const high = alerts.filter(a => a.severity === ALERT_SEVERITY.HIGH).length;
    const medium = alerts.filter(a => a.severity === ALERT_SEVERITY.MEDIUM).length;
    const low = alerts.filter(a => a.severity === ALERT_SEVERITY.LOW).length;
    const info = alerts.filter(a => a.severity === ALERT_SEVERITY.INFO).length;

    return {
      total: alerts.length,
      unread,
      high,
      medium,
      low,
      info,
      today: todayAlerts.length
    };
  }

  // Filter alerts
  filterAlerts(alerts, filters) {
    return alerts.filter(alert => {
      // Severity filter
      if (filters.severity !== 'all' && alert.severity !== filters.severity) {
        return false;
      }

      // Type filter
      if (filters.type !== 'all' && alert.type !== filters.type) {
        return false;
      }

      // Status filter
      if (filters.status !== 'all' && alert.status !== filters.status) {
        return false;
      }

      // Vehicle filter
      if (filters.vehicle !== 'all' && alert.vehicleId !== filters.vehicle) {
        return false;
      }

      // Date range filter
      if (filters.dateRange) {
        const alertDate = new Date(alert.timestamp);
        if (alertDate < filters.dateRange.start || alertDate > filters.dateRange.end) {
          return false;
        }
      }

      // Search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const matches = 
          alert.title?.toLowerCase().includes(searchLower) ||
          alert.description?.toLowerCase().includes(searchLower) ||
          alert.vehicleName?.toLowerCase().includes(searchLower) ||
          alert.driverName?.toLowerCase().includes(searchLower);
        
        if (!matches) return false;
      }

      return true;
    });
  }

  // Sort alerts
  sortAlerts(alerts, sortBy = 'timestamp', order = 'desc') {
    return [...alerts].sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      // Handle dates
      if (sortBy.includes('At') || sortBy === 'timestamp') {
        aValue = new Date(aValue || 0);
        bValue = new Date(bValue || 0);
      }

      // Handle severity sorting
      if (sortBy === 'severity') {
        const severityOrder = {
          [ALERT_SEVERITY.CRITICAL]: 5,
          [ALERT_SEVERITY.HIGH]: 4,
          [ALERT_SEVERITY.MEDIUM]: 3,
          [ALERT_SEVERITY.LOW]: 2,
          [ALERT_SEVERITY.INFO]: 1
        };
        aValue = severityOrder[a.severity] || 0;
        bValue = severityOrder[b.severity] || 0;
      }

      if (order === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  }

  // Search alerts
  searchAlerts(alerts, query) {
    if (!query.trim()) return alerts;

    const searchLower = query.toLowerCase();
    return alerts.filter(alert => {
      return (
        alert.title?.toLowerCase().includes(searchLower) ||
        alert.description?.toLowerCase().includes(searchLower) ||
        alert.vehicleName?.toLowerCase().includes(searchLower) ||
        alert.driverName?.toLowerCase().includes(searchLower) ||
        alert.type?.toLowerCase().includes(searchLower)
      );
    });
  }

  // Format alert for display
  formatAlert(alert) {
    const time = new Date(alert.timestamp);
    const now = new Date();
    const diffMs = now - time;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    let timeAgo;
    if (diffMins < 1) {
      timeAgo = 'Just now';
    } else if (diffMins < 60) {
      timeAgo = `${diffMins} minute${diffMins === 1 ? '' : 's'} ago`;
    } else if (diffHours < 24) {
      timeAgo = `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
    } else {
      timeAgo = `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
    }

    return {
      ...alert,
      formattedTime: timeAgo,
      fullDate: time.toLocaleString(),
      isNew: diffMins < 5
    };
  }

  // Send browser notification
  sendBrowserNotification(alert) {
    if (!("Notification" in window) || Notification.permission !== "granted") {
      return;
    }

    const notification = new Notification(alert.title, {
      body: alert.description,
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      tag: alert.id,
      renotify: true,
      silent: false,
      data: { alertId: alert.id }
    });

    notification.onclick = () => {
      window.focus();
      // Dispatch custom event for notification click
      const event = new CustomEvent('alert-notification-click', { 
        detail: { alertId: alert.id } 
      });
      window.dispatchEvent(event);
      notification.close();
    };

    // Auto close after 10 seconds
    setTimeout(() => notification.close(), 10000);
  }

  // Play alert sound
  playAlertSound(severity) {
    const soundUrl = this.sounds[severity];
    if (soundUrl) {
      const audio = new Audio(soundUrl);
      audio.volume = 0.5;
      audio.play().catch(e => console.warn('Failed to play alert sound:', e));
    }
  }

  // Storage methods
  async saveAlert(alert) {
    try {
      const existing = await this.loadAlerts();
      const updated = [alert, ...existing];
      localStorage.setItem(this.storageKey, JSON.stringify(updated));
    } catch (error) {
      throw new Error('Failed to save alert to storage');
    }
  }

  async loadAlerts() {
    try {
      const data = localStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.warn('Failed to load alerts from storage:', error);
      return [];
    }
  }

  async updateAlert(id, updates) {
    try {
      const alerts = await this.loadAlerts();
      const updated = alerts.map(alert => 
        alert.id === id ? { ...alert, ...updates } : alert
      );
      localStorage.setItem(this.storageKey, JSON.stringify(updated));
    } catch (error) {
      throw new Error('Failed to update alert in storage');
    }
  }

  async deleteAlert(id) {
    try {
      const alerts = await this.loadAlerts();
      const updated = alerts.filter(alert => alert.id !== id);
      localStorage.setItem(this.storageKey, JSON.stringify(updated));
    } catch (error) {
      throw new Error('Failed to delete alert from storage');
    }
  }

  async markAllAsRead() {
    try {
      const alerts = await this.loadAlerts();
      const now = new Date().toISOString();
      const updated = alerts.map(alert => ({
        ...alert,
        status: alert.status === 'unread' ? 'read' : alert.status,
        readAt: alert.status === 'unread' ? now : alert.readAt
      }));
      localStorage.setItem(this.storageKey, JSON.stringify(updated));
    } catch (error) {
      throw new Error('Failed to mark all alerts as read');
    }
  }

  async bulkUpdateAlerts(ids, updates) {
    try {
      const alerts = await this.loadAlerts();
      const updated = alerts.map(alert => 
        ids.includes(alert.id) ? { ...alert, ...updates } : alert
      );
      localStorage.setItem(this.storageKey, JSON.stringify(updated));
    } catch (error) {
      throw new Error('Failed to bulk update alerts');
    }
  }

  async clearAlerts() {
    try {
      localStorage.removeItem(this.storageKey);
    } catch (error) {
      throw new Error('Failed to clear alerts');
    }
  }

  // Export alerts
  exportAlerts(alerts, format = 'json') {
    if (format === 'json') {
      const dataStr = JSON.stringify(alerts, null, 2);
      const dataUri = `data:application/json;charset=utf-8,${encodeURIComponent(dataStr)}`;
      
      const exportFileDefaultName = `alerts-${new Date().toISOString().split('T')[0]}.json`;
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
    } else if (format === 'csv') {
      // CSV export implementation
      const headers = ['Timestamp', 'Type', 'Severity', 'Vehicle', 'Driver', 'Description', 'Status'];
      const rows = alerts.map(alert => [
        new Date(alert.timestamp).toLocaleString(),
        alert.type,
        alert.severity,
        alert.vehicleName,
        alert.driverName,
        alert.description,
        alert.status
      ]);
      
      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');
      
      const dataUri = `data:text/csv;charset=utf-8,${encodeURIComponent(csvContent)}`;
      const exportFileDefaultName = `alerts-${new Date().toISOString().split('T')[0]}.csv`;
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
    }
  }

  // Helper methods
  getSpeedAlertSeverity(speed, limit) {
    const percentageOver = ((speed - limit) / limit) * 100;
    
    if (percentageOver > 50) return ALERT_SEVERITY.CRITICAL;
    if (percentageOver > 30) return ALERT_SEVERITY.HIGH;
    if (percentageOver > 15) return ALERT_SEVERITY.MEDIUM;
    return ALERT_SEVERITY.LOW;
  }
}

export const alertService = new AlertService();