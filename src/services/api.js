// Add these functions to your existing api.js

export const mapService = {
  // Get mock vehicle positions (replace with real API)
  getLivePositions: async () => {
    // This would be your real API call
    return [
      {
        id: '1',
        currentLocation: {
          lat: 28.6139 + (Math.random() - 0.5) * 0.01,
          lng: 77.2090 + (Math.random() - 0.5) * 0.01,
          address: 'Delhi, India'
        },
        speed: 40 + Math.random() * 40,
        updatedAt: new Date().toISOString()
      },
      // Add more vehicles...
    ];
  },
  
  // Geocode address
  geocodeAddress: async (address) => {
    try {
      // Using OpenStreetMap Nominatim API (free)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`
      );
      return await response.json();
    } catch (error) {
      console.error('Geocoding error:', error);
      return [];
    }
  },
  
  // Reverse geocode
  reverseGeocode: async (lat, lng) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      return await response.json();
    } catch (error) {
      console.error('Reverse geocoding error:', error);
      return {};
    }
  }
};