// services/api/vehicleService.js

// Mock implementation - replace with actual API calls
export const vehicleService = {
  // Cache keys
  CACHE_KEYS: {
    VEHICLES: 'vehicles_cache',
    VEHICLES_TIMESTAMP: 'vehicles_cache_timestamp',
    CACHE_DURATION: 5 * 60 * 1000 // 5 minutes
  },

  // Get all vehicles
  async getAllVehicles(options = {}) {
    const { signal } = options;
    
    // In real app, this would be an API call
    // const response = await fetch('/api/vehicles', { signal });
    // return await response.json();
    
    // Mock response
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (signal?.aborted) {
          reject(new DOMException('Aborted', 'AbortError'));
          return;
        }
        
        const mockVehicles = [
          {
            id: 'VH-001',
            name: 'Truck-01',
            type: 'truck',
            licensePlate: 'MH-01-AB-1234',
            model: 'Tata 1613',
            status: 'active',
            currentLocation: { lat: 19.0760, lng: 72.8777, address: 'Mumbai, Maharashtra' },
            speed: 65,
            fuelLevel: 78,
            totalDistance: 45230,
            avgFuelConsumption: 4.2,
            updatedAt: new Date().toISOString(),
            driver: { id: 'DR-001', name: 'John Doe' }
          },
          // ... more vehicles
        ];
        
        resolve(mockVehicles);
      }, 300);
    });
  },

  // Get cached vehicles
  async getCachedVehicles() {
    try {
      const cached = localStorage.getItem(this.CACHE_KEYS.VEHICLES);
      const timestamp = localStorage.getItem(this.CACHE_KEYS.VEHICLES_TIMESTAMP);
      
      if (!cached || !timestamp) return null;
      
      const age = Date.now() - parseInt(timestamp);
      if (age > this.CACHE_KEYS.CACHE_DURATION) {
        // Cache expired
        localStorage.removeItem(this.CACHE_KEYS.VEHICLES);
        localStorage.removeItem(this.CACHE_KEYS.VEHICLES_TIMESTAMP);
        return null;
      }
      
      return JSON.parse(cached);
    } catch (error) {
      console.warn('Failed to read from cache:', error);
      return null;
    }
  },

  // Cache vehicles
  async cacheVehicles(vehicles) {
    try {
      localStorage.setItem(this.CACHE_KEYS.VEHICLES, JSON.stringify(vehicles));
      localStorage.setItem(this.CACHE_KEYS.VEHICLES_TIMESTAMP, Date.now().toString());
    } catch (error) {
      console.warn('Failed to cache vehicles:', error);
    }
  },

  // Invalidate cache
  async invalidateCache() {
    try {
      localStorage.removeItem(this.CACHE_KEYS.VEHICLES);
      localStorage.removeItem(this.CACHE_KEYS.VEHICLES_TIMESTAMP);
    } catch (error) {
      console.warn('Failed to invalidate cache:', error);
    }
  },

  // Add vehicle
  async addVehicle(vehicleData) {
    // Mock API call
    return new Promise((resolve) => {
      setTimeout(() => {
        const newVehicle = {
          ...vehicleData,
          id: `VH-${Math.random().toString(36).substr(2, 9)}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        resolve(newVehicle);
      }, 500);
    });
  },

  // Update vehicle
  async updateVehicle(vehicleId, updates) {
    // Mock API call
    return new Promise((resolve) => {
      setTimeout(() => {
        const updatedVehicle = {
          ...updates,
          id: vehicleId,
          updatedAt: new Date().toISOString()
        };
        resolve(updatedVehicle);
      }, 500);
    });
  },

  // Delete vehicle
  async deleteVehicle(vehicleId) {
    // Mock API call
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true, id: vehicleId });
      }, 500);
    });
  },

  // Get live positions
  async getLivePositions(options = {}) {
    const { force = false } = options;
    if (force) {
      // force refresh requested (no-op for mock)
      // Intentionally left as a no-op to respect the API
    }
    
    // Mock API call
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockPositions = [
          {
            id: 'VH-001',
            location: { 
              lat: 19.0760 + (Math.random() - 0.5) * 0.01, 
              lng: 72.8777 + (Math.random() - 0.5) * 0.01 
            },
            speed: 65 + (Math.random() - 0.5) * 10,
            fuelLevel: 78 - Math.random() * 2,
            timestamp: new Date().toISOString()
          },
          // ... more positions
        ];
        resolve(mockPositions);
      }, 300);
    });
  },

  // Export vehicles
  async exportVehicles(format = 'json') {
    const vehicles = await this.getAllVehicles();
    
    if (format === 'json') {
      return vehicles;
    } else if (format === 'csv') {
      // Convert to CSV format
      const headers = ['ID', 'Name', 'Type', 'License Plate', 'Status', 'Speed', 'Fuel Level'];
      const rows = vehicles.map(v => [
        v.id, v.name, v.type, v.licensePlate, v.status, v.speed, v.fuelLevel
      ]);
      
      return [headers, ...rows];
    }
    
    throw new Error(`Unsupported export format: ${format}`);
  }
};