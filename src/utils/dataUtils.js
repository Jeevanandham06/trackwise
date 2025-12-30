// Data utilities for processing and formatting
export const dataUtils = {
  // Format date for display
  formatDate(date, format = 'dd/MM/yyyy HH:mm') {
    if (!date) return '';
    
    const d = new Date(date);
    const pad = (num) => num.toString().padStart(2, '0');
    
    const formats = {
      'dd/MM/yyyy': `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`,
      'MM/dd/yyyy': `${pad(d.getMonth() + 1)}/${pad(d.getDate())}/${d.getFullYear()}`,
      'yyyy-MM-dd': `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
      'dd/MM/yyyy HH:mm': `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`,
      'HH:mm:ss': `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`,
      'relative': this.getRelativeTime(d)
    };
    
    return formats[format] || formats['dd/MM/yyyy HH:mm'];
  },

  // Get relative time (e.g., "2 hours ago")
  getRelativeTime(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);

    if (diffSec < 60) return 'Just now';
    if (diffMin < 60) return `${diffMin} minute${diffMin > 1 ? 's' : ''} ago`;
    if (diffHour < 24) return `${diffHour} hour${diffHour > 1 ? 's' : ''} ago`;
    if (diffDay < 7) return `${diffDay} day${diffDay > 1 ? 's' : ''} ago`;
    
    return this.formatDate(date, 'dd/MM/yyyy');
  },

  // Format number with commas
  formatNumber(num) {
    if (typeof num !== 'number') return '0';
    return num.toLocaleString('en-IN');
  },

  // Format distance
  formatDistance(meters, unit = 'km') {
    if (unit === 'km') {
      const km = meters / 1000;
      return `${km.toFixed(1)} km`;
    }
    return `${Math.round(meters)} m`;
  },

  // Format speed
  formatSpeed(kmh) {
    return `${kmh.toFixed(0)} km/h`;
  },

  // Format fuel consumption
  formatFuelConsumption(liters, distanceKm) {
    if (distanceKm === 0) return '0.0 km/L';
    const kmPerLiter = distanceKm / liters;
    return `${kmPerLiter.toFixed(1)} km/L`;
  },

  // Calculate trip statistics
  calculateTripStats(trips) {
    if (!trips || trips.length === 0) {
      return {
        totalDistance: 0,
        totalDuration: 0,
        avgSpeed: 0,
        totalFuel: 0,
        totalTrips: 0
      };
    }

    const stats = trips.reduce((acc, trip) => {
      acc.totalDistance += trip.distance || 0;
      acc.totalDuration += this.getDurationInMinutes(trip.duration) || 0;
      acc.totalFuel += trip.fuelConsumed || 0;
      return acc;
    }, { totalDistance: 0, totalDuration: 0, totalFuel: 0 });

    stats.totalTrips = trips.length;
    stats.avgSpeed = stats.totalDuration > 0 
      ? (stats.totalDistance / (stats.totalDuration / 60)).toFixed(1)
      : 0;

    return stats;
  },

  // Get duration in minutes from string (e.g., "2 hours 30 minutes")
  getDurationInMinutes(durationString) {
    if (!durationString) return 0;
    
    let minutes = 0;
    const hourMatch = durationString.match(/(\d+)\s*hour/);
    const minuteMatch = durationString.match(/(\d+)\s*minute/);
    
    if (hourMatch) minutes += parseInt(hourMatch[1]) * 60;
    if (minuteMatch) minutes += parseInt(minuteMatch[1]);
    
    return minutes;
  },

  // Filter data by date range
  filterByDateRange(data, startDate, endDate, dateField = 'timestamp') {
    if (!startDate || !endDate) return data;
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999); // End of day
    
    return data.filter(item => {
      const itemDate = new Date(item[dateField]);
      return itemDate >= start && itemDate <= end;
    });
  },

  // Group data by field
  groupBy(data, field) {
    return data.reduce((groups, item) => {
      const key = item[field];
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(item);
      return groups;
    }, {});
  },

  // Sort data by field
  sortBy(data, field, direction = 'asc') {
    return [...data].sort((a, b) => {
      const aVal = a[field];
      const bVal = b[field];
      
      if (direction === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });
  },

  // Calculate moving average
  calculateMovingAverage(data, windowSize = 5, field) {
    if (!data || data.length === 0) return [];
    
    const result = [];
    for (let i = 0; i < data.length; i++) {
      const start = Math.max(0, i - Math.floor(windowSize / 2));
      const end = Math.min(data.length, start + windowSize);
      
      const slice = data.slice(start, end);
      const sum = slice.reduce((acc, item) => acc + item[field], 0);
      const avg = sum / slice.length;
      
      result.push({
        ...data[i],
        [`${field}_avg`]: avg
      });
    }
    
    return result;
  },

  // Generate CSV from data
  generateCSV(data, columns) {
    if (!data || data.length === 0) return '';
    
    const headers = columns.map(col => col.header).join(',');
    const rows = data.map(row => {
      return columns.map(col => {
        let value = row[col.key];
        if (col.format) {
          value = col.format(value);
        }
        // Escape commas and quotes
        return `"${String(value).replace(/"/g, '""')}"`;
      }).join(',');
    }).join('\n');
    
    return `${headers}\n${rows}`;
  },

  // Calculate percent change
  calculatePercentChange(current, previous) {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / Math.abs(previous)) * 100;
  },

  // Generate color based on status
  getStatusColor(status) {
    const colors = {
      active: '#4CAF50',
      idle: '#FFC107',
      maintenance: '#FF5722',
      inactive: '#9E9E9E',
      completed: '#4CAF50',
      'in-progress': '#2196F3',
      cancelled: '#F44336',
      pending: '#FF9800'
    };
    
    return colors[status] || '#757575';
  },

  // Validate email
  isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  },

  // Validate phone number (basic)
  isValidPhone(phone) {
    const re = /^\+?[1-9]\d{0,15}$/;
    return re.test(phone.replace(/[\s()-]/g, ''));
  },

  // Debounce function
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  // Throttle function
  throttle(func, limit) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  },

  // Deep clone object
  deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  },

  // Merge objects deeply
  deepMerge(target, source) {
    const output = { ...target };
    if (this.isObject(target) && this.isObject(source)) {
      Object.keys(source).forEach(key => {
        if (this.isObject(source[key])) {
          if (!(key in target)) {
            output[key] = source[key];
          } else {
            output[key] = this.deepMerge(target[key], source[key]);
          }
        } else {
          output[key] = source[key];
        }
      });
    }
    return output;
  },

  isObject(item) {
    return item && typeof item === 'object' && !Array.isArray(item);
  },

  // Generate unique ID
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  },

  // Format currency
  formatCurrency(amount, currency = 'INR') {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }
};
