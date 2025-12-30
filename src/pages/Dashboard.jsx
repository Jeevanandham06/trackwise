import React, { useState } from 'react';
import { FiNavigation, FiClock, FiAlertTriangle, FiCheckCircle } from 'react-icons/fi';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import './Dashboard.css';

const Dashboard = () => {
  const [stats] = useState({
    totalVehicles: 24,
    activeVehicles: 18,
    totalDistance: '4,827 km',
    alertsToday: 7,
  });

  const [recentTrips] = useState([
    { id: 1, vehicle: 'Truck-01', driver: 'John Doe', startTime: '08:00 AM', endTime: '05:00 PM', distance: '320 km', status: 'completed' },
    { id: 2, vehicle: 'Van-02', driver: 'Jane Smith', startTime: '09:30 AM', endTime: '04:00 PM', distance: '210 km', status: 'in-progress' },
    { id: 3, vehicle: 'Car-03', driver: 'Mike Johnson', startTime: '10:00 AM', endTime: '03:00 PM', distance: '180 km', status: 'completed' },
  ]);

  const fuelData = [
    { name: 'Mon', value: 85 },
    { name: 'Tue', value: 78 },
    { name: 'Wed', value: 82 },
    { name: 'Thu', value: 65 },
    { name: 'Fri', value: 90 },
    { name: 'Sat', value: 88 },
    { name: 'Sun', value: 92 },
  ];

  const speedData = [
    { time: '00:00', speed: 45 },
    { time: '04:00', speed: 60 },
    { time: '08:00', speed: 85 },
    { time: '12:00', speed: 72 },
    { time: '16:00', speed: 68 },
    { time: '20:00', speed: 55 },
  ];

  const vehicleStatusData = [
    { name: 'Active', value: 18, color: '#4CAF50' },
    { name: 'Idle', value: 4, color: '#FFC107' },
    { name: 'Maintenance', value: 2, color: '#FF5722' },
  ];

  const COLORS = ['#4CAF50', '#FFC107', '#FF5722'];

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard Overview</h1>
        <div className="date-range">
          <span>Today: {new Date().toLocaleDateString()}</span>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#E3F2FD' }}>
            <FiNavigation />
          </div>
          <div className="stat-info">
            <h3>{stats.totalVehicles}</h3>
            <p>Total Vehicles</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#E8F5E9' }}>
            <FiCheckCircle />
          </div>
          <div className="stat-info">
            <h3>{stats.activeVehicles}</h3>
            <p>Active Vehicles</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#FFF3E0' }}>
            <FiClock />
          </div>
          <div className="stat-info">
            <h3>{stats.totalDistance}</h3>
            <p>Total Distance</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#FFEBEE' }}>
            <FiAlertTriangle />
          </div>
          <div className="stat-info">
            <h3>{stats.alertsToday}</h3>
            <p>Alerts Today</p>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Fuel Efficiency</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={fuelData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="value" stroke="#2196F3" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Average Speed</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={speedData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="speed" fill="#4CAF50" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Vehicle Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={vehicleStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {vehicleStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="recent-trips">
        <h3>Recent Trips</h3>
        <div className="trips-table">
          <table>
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Driver</th>
                <th>Start Time</th>
                <th>End Time</th>
                <th>Distance</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentTrips.map(trip => (
                <tr key={trip.id}>
                  <td>{trip.vehicle}</td>
                  <td>{trip.driver?.name || trip.driver || '—'}</td>
                  <td>{trip.startTime}</td>
                  <td>{trip.endTime}</td>
                  <td>{trip.distance}</td>
                  <td>
                    <span className={`status-badge ${trip.status}`}>
                      {trip.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;