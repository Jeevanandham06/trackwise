// Map service for MapMyIndia integration
export const mapService = {
  // Initialize MapMyIndia map
  initializeMap(containerId, options = {}) {
    return new Promise((resolve, reject) => {
      if (window.MapmyIndia) {
        const map = new window.MapmyIndia.Map(containerId, {
          center: options.center || [28.6139, 77.2090], // Delhi coordinates
          zoom: options.zoom || 12,
          ...options
        });
        resolve(map);
      } else {
        reject(new Error('MapMyIndia SDK not loaded'));
      }
    });
  },

  // Add vehicle marker to map
  addVehicleMarker(map, vehicle, onClick) {
    const { position, status, name, type } = vehicle;
    
    // Choose marker icon based on vehicle type and status
    const iconUrl = this.getVehicleIcon(type, status);
    
    const marker = new window.MapmyIndia.Marker({
      map: map,
      position: [position.lat, position.lng],
      icon: iconUrl,
      title: name,
      draggable: false
    });

    // Add click event
    marker.addListener('click', () => {
      if (onClick) onClick(vehicle);
    });

    return marker;
  },

  // Get vehicle icon URL based on type and status
  getVehicleIcon(type, status) {
    const icons = {
      truck: {
        active: '/icons/truck-active.png',
        idle: '/icons/truck-idle.png',
        maintenance: '/icons/truck-maintenance.png',
        inactive: '/icons/truck-inactive.png'
      },
      van: {
        active: '/icons/van-active.png',
        idle: '/icons/van-idle.png',
        maintenance: '/icons/van-maintenance.png',
        inactive: '/icons/van-inactive.png'
      },
      car: {
        active: '/icons/car-active.png',
        idle: '/icons/car-idle.png',
        maintenance: '/icons/car-maintenance.png',
        inactive: '/icons/car-inactive.png'
      }
    };

    return icons[type]?.[status] || icons.truck.active;
  },

  // Draw route on map
  drawRoute(map, coordinates, options = {}) {
    const polyline = new window.MapmyIndia.Polyline({
      path: coordinates.map(coord => [coord.lat, coord.lng]),
      strokeColor: options.color || '#2196F3',
      strokeOpacity: options.opacity || 0.8,
      strokeWeight: options.weight || 4,
      map: map
    });

    return polyline;
  },

  // Add geofence polygon
  addGeofence(map, coordinates, options = {}) {
    const polygon = new window.MapmyIndia.Polygon({
      paths: coordinates.map(coord => [coord.lat, coord.lng]),
      strokeColor: options.strokeColor || '#FF0000',
      strokeOpacity: options.strokeOpacity || 0.8,
      strokeWeight: options.strokeWeight || 2,
      fillColor: options.fillColor || '#FF0000',
      fillOpacity: options.fillOpacity || 0.2,
      map: map
    });

    return polygon;
  },

  // Fit bounds to show all markers
  fitBounds(map, markers) {
    if (!markers || markers.length === 0) return;

    const bounds = new window.MapmyIndia.LatLngBounds();
    markers.forEach(marker => {
      const position = marker.getPosition();
      if (position) {
        bounds.extend(position);
      }
    });

    map.fitBounds(bounds);
  },

  // Get address from coordinates (reverse geocoding)
  reverseGeocode(lat, lng) {
    return new Promise((resolve, reject) => {
      if (window.MapmyIndia && window.MapmyIndia.geocoding) {
        window.MapmyIndia.geocoding.reverse({
          lat: lat,
          lng: lng
        }).then(response => {
          resolve(response);
        }).catch(error => {
          reject(error);
        });
      } else {
        reject(new Error('MapMyIndia geocoding not available'));
      }
    });
  },

  // Get coordinates from address (geocoding)
  geocode(address) {
    return new Promise((resolve, reject) => {
      if (window.MapmyIndia && window.MapmyIndia.geocoding) {
        window.MapmyIndia.geocoding.forward({
          address: address
        }).then(response => {
          resolve(response);
        }).catch(error => {
          reject(error);
        });
      } else {
        reject(new Error('MapMyIndia geocoding not available'));
      }
    });
  },

  // Calculate distance between two points
  calculateDistance(point1, point2) {
    const R = 6371; // Earth's radius in km
    const dLat = this.deg2rad(point2.lat - point1.lat);
    const dLon = this.deg2rad(point2.lng - point1.lng);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.deg2rad(point1.lat)) * Math.cos(this.deg2rad(point2.lat)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  },

  deg2rad(deg) {
    return deg * (Math.PI/180);
  },

  // Get route between two points
  getRoute(origin, destination, travelMode = 'driving') {
    return new Promise((resolve, reject) => {
      if (window.MapmyIndia && window.MapmyIndia.directions) {
        window.MapmyIndia.directions.route({
          origin: origin,
          destination: destination,
          travelMode: travelMode
        }).then(response => {
          resolve(response);
        }).catch(error => {
          reject(error);
        });
      } else {
        reject(new Error('MapMyIndia directions not available'));
      }
    });
  },

  // Add traffic layer
  addTrafficLayer(map) {
    const trafficLayer = new window.MapmyIndia.TrafficLayer({
      map: map
    });
    return trafficLayer;
  },

  // Add custom marker with HTML
  addCustomMarker(map, position, html, options = {}) {
    const div = document.createElement('div');
    div.innerHTML = html;
    div.style.position = 'absolute';
    div.style.transform = 'translate(-50%, -50%)';

    const marker = new window.MapmyIndia.OverlayView();
    marker.onAdd = function() {
      const panes = this.getPanes();
      panes.overlayMouseTarget.appendChild(div);
    };

    marker.draw = function() {
      const point = this.getProjection().fromLatLngToDivPixel(
        new window.MapmyIndia.LatLng(position.lat, position.lng)
      );
      if (point) {
        div.style.left = point.x + 'px';
        div.style.top = point.y + 'px';
      }
    };

    marker.onRemove = function() {
      if (div.parentNode) {
        div.parentNode.removeChild(div);
      }
    };

    marker.setMap(map);
    return marker;
  },

  // Remove marker from map
  removeMarker(marker) {
    if (marker) {
      marker.setMap(null);
    }
  },

  // Clear all markers
  clearMarkers(markers) {
    markers.forEach(marker => {
      this.removeMarker(marker);
    });
  },

  // Update marker position
  updateMarkerPosition(marker, newPosition) {
    if (marker) {
      marker.setPosition([newPosition.lat, newPosition.lng]);
    }
  },

  // Get current map center
  getMapCenter(map) {
    const center = map.getCenter();
    return {
      lat: center.lat(),
      lng: center.lng()
    };
  },

  // Get current zoom level
  getZoom(map) {
    return map.getZoom();
  },

  // Add click listener to map
  addMapClickListener(map, callback) {
    window.MapmyIndia.event.addListener(map, 'click', (event) => {
      const position = {
        lat: event.latLng.lat(),
        lng: event.latLng.lng()
      };
      callback(position);
    });
  },

  // Add info window
  addInfoWindow(map, content, position) {
    const infoWindow = new window.MapmyIndia.InfoWindow({
      content: content,
      position: [position.lat, position.lng]
    });
    
    infoWindow.open(map);
    return infoWindow;
  }
};
