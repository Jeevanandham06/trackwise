// Map utility functions for Leaflet
// Remove the direct import of L from here

// Fix Leaflet icon issue - This should be done in the component/hook
export const fixLeafletIcons = (L) => {
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
    iconUrl: require('leaflet/dist/images/marker-icon.png'),
    shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
  });
};

// Custom vehicle icons - Now accepts L as parameter
export const createVehicleIcon = (vehicleType, status = 'active', L) => {
  const color = getStatusColor(status);
  const iconSize = [40, 40];
  const iconAnchor = [20, 40];
  
  // You can use emojis or custom SVG
  const typeIcons = {
    truck: '🚚',
    van: '🚐', 
    car: '🚗',
    bus: '🚌',
    bike: '🏍️'
  };
  
  // Create custom HTML marker
  const iconHtml = `
    <div style="
      background-color: ${color};
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      color: white;
      border: 3px solid white;
      box-shadow: 0 2px 5px rgba(0,0,0,0.3);
    ">
      ${typeIcons[vehicleType] || '🚗'}
    </div>
  `;
  
  return L.divIcon({
    html: iconHtml,
    className: 'custom-vehicle-marker',
    iconSize,
    iconAnchor,
  });
};

export const getStatusColor = (status) => {
  switch(status) {
    case 'active': return '#10B981'; // Green
    case 'idle': return '#F59E0B';   // Yellow
    case 'alert': return '#EF4444';  // Red
    case 'inactive': return '#6B7280'; // Gray
    default: return '#3B82F6';       // Blue
  }
};

// Calculate distance between two coordinates (in km)
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Generate route coordinates between points
export const generateRoute = (start, end, points = 10) => {
  const route = [];
  const latStep = (end.lat - start.lat) / points;
  const lngStep = (end.lng - start.lng) / points;
  
  for (let i = 0; i <= points; i++) {
    route.push([
      start.lat + (latStep * i),
      start.lng + (lngStep * i)
    ]);
  }
  return route;
};

// Get map tile URL based on style
export const getTileUrl = (style = 'standard') => {
  const tileUrls = {
    standard: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    dark: 'https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png',
    light: 'https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}{r}.png',
    satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    topographic: 'https://tile.opentopomap.org/{z}/{x}/{y}.png'
  };
  return tileUrls[style] || tileUrls.standard;
};