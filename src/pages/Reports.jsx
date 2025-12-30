import React, { useState } from 'react';
import {
  FiDownload,
  FiFilter,
  FiCalendar,
  FiPrinter,
  FiBarChart2,
  FiTrendingUp,
  FiTrendingDown,
  FiDollarSign,
  FiUsers,
  FiNavigation
} from 'react-icons/fi';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import './Reports.css';

const Reports = () => {
  const [reportType, setReportType] = useState('daily');
  const [dateRange, setDateRange] = useState({
    start: '2024-01-01',
    end: '2024-01-31'
  });

  const fuelData = [
    { name: 'Jan', value: 4250 },
    { name: 'Feb', value: 3980 },
    { name: 'Mar', value: 4120 },
    { name: 'Apr', value: 3850 },
    { name: 'May', value: 4320 },
    { name: 'Jun', value: 4100 },
  ];

  const distanceData = [
    { name: 'Week 1', distance: 2450 },
    { name: 'Week 2', distance: 3210 },
    { name: 'Week 3', distance: 2980 },
    { name: 'Week 4', distance: 3560 },
  ];

  const vehicleUtilization = [
    { name: 'Active', value: 65, color: '#4CAF50' },
    { name: 'Idle', value: 20, color: '#FFC107' },
    { name: 'Maintenance', value: 10, color: '#FF5722' },
    { name: 'Inactive', value: 5, color: '#9E9E9E' },
  ];

  const driverPerformance = [
    { name: 'John Doe', trips: 24, distance: 4523, rating: 4.8 },
    { name: 'Jane Smith', trips: 21, distance: 3987, rating: 4.6 },
    { name: 'Mike Johnson', trips: 18, distance: 3560, rating: 4.9 },
    { name: 'Robert Brown', trips: 22, distance: 4120, rating: 4.5 },
    { name: 'Sarah Wilson', trips: 19, distance: 3650, rating: 4.7 },
  ];

  const costBreakdown = [
    { category: 'Fuel', amount: 42500, percentage: 45 },
    { category: 'Maintenance', amount: 18500, percentage: 20 },
    { category: 'Insurance', amount: 12000, percentage: 13 },
    { category: 'Salaries', amount: 15000, percentage: 16 },
    { category: 'Other', amount: 6500, percentage: 7 },
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  const summaryStats = [
    {
      title: 'Total Distance',
      value: '45,230 km',
      change: '+12.5%',
      trend: 'up',
      icon: <FiNavigation />
    },
    {
      title: 'Fuel Consumption',
      value: '4,250 L',
      change: '-5.2%',
      trend: 'down',
      icon: <FiBarChart2 />
    },
    {
      title: 'Total Cost',
      value: '₹94,500',
      change: '+8.3%',
      trend: 'up',
      icon: <FiDollarSign />
    },
    {
      title: 'Driver Efficiency',
      value: '92.5%',
      change: '+3.1%',
      trend: 'up',
      icon: <FiUsers />
    },
  ];

  const handleExport = (format) => {
    alert(`Exporting report in ${format} format...`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="reports">
      <div className="reports-header">
        <h1>Reports & Analytics</h1>
        <div className="header-actions">
          <div className="date-filter">
            <FiCalendar />
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
            />
            <span>to</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
            />
          </div>
          <div className="action-buttons">
            <button className="action-btn" onClick={() => handleExport('PDF')}>
              <FiDownload />
              <span>PDF</span>
            </button>
            <button className="action-btn" onClick={() => handleExport('Excel')}>
              <FiDownload />
              <span>Excel</span>
            </button>
            <button className="action-btn" onClick={handlePrint}>
              <FiPrinter />
              <span>Print</span>
            </button>
          </div>
        </div>
      </div>

      <div className="report-filters">
        <div className="filter-tabs">
          {['daily', 'weekly', 'monthly', 'quarterly', 'yearly'].map(type => (
            <button
              key={type}
              className={`filter-tab ${reportType === type ? 'active' : ''}`}
              onClick={() => setReportType(type)}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
        <div className="filter-group">
          <FiFilter />
          <select>
            <option value="all">All Vehicles</option>
            <option value="trucks">Trucks Only</option>
            <option value="vans">Vans Only</option>
            <option value="cars">Cars Only</option>
          </select>
        </div>
      </div>

      <div className="summary-stats">
        {summaryStats.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className="stat-icon" style={{ 
              backgroundColor: stat.trend === 'up' ? '#E8F5E9' : '#FFEBEE' 
            }}>
              {stat.icon}
            </div>
            <div className="stat-content">
              <h3>{stat.value}</h3>
              <p>{stat.title}</p>
              <div className={`stat-trend ${stat.trend}`}>
                {stat.trend === 'up' ? <FiTrendingUp /> : <FiTrendingDown />}
                <span>{stat.change}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="charts-grid">
        <div className="chart-container">
          <div className="chart-header">
            <h3>Fuel Consumption Trend</h3>
            <span className="chart-subtitle">Last 6 months</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={fuelData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#2196F3" name="Fuel (L)" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <div className="chart-header">
            <h3>Distance Covered</h3>
            <span className="chart-subtitle">Weekly breakdown</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={distanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="distance" stroke="#4CAF50" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <div className="chart-header">
            <h3>Vehicle Utilization</h3>
            <span className="chart-subtitle">Current status distribution</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={vehicleUtilization}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {vehicleUtilization.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <div className="chart-header">
            <h3>Operating Costs Breakdown</h3>
            <span className="chart-subtitle">Monthly distribution</span>
          </div>
          <div className="cost-breakdown">
            {costBreakdown.map((item, index) => (
              <div key={index} className="cost-item">
                <div className="cost-header">
                  <span className="cost-category">{item.category}</span>
                  <span className="cost-amount">₹{item.amount.toLocaleString()}</span>
                </div>
                <div className="cost-bar">
                  <div 
                    className="cost-fill"
                    style={{ width: `${item.percentage}%`, backgroundColor: COLORS[index] }}
                  ></div>
                  <span className="cost-percentage">{item.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="detailed-reports">
        <div className="driver-performance">
          <div className="section-header">
            <h3>Driver Performance</h3>
            <button className="view-all">View All</button>
          </div>
          <div className="performance-table">
            <table>
              <thead>
                <tr>
                  <th>Driver</th>
                  <th>Trips</th>
                  <th>Distance</th>
                  <th>Rating</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {driverPerformance.map((driver, index) => (
                  <tr key={index}>
                    <td>
                      <div className="driver-info">
                        <div className="driver-avatar">
                          {driver.name.charAt(0)}
                        </div>
                        <span>{driver.name}</span>
                      </div>
                    </td>
                    <td>{driver.trips}</td>
                    <td>{driver.distance.toLocaleString()} km</td>
                    <td>
                      <div className="rating">
                        <div className="stars">
                          {'★'.repeat(Math.floor(driver.rating))}
                          {'☆'.repeat(5 - Math.floor(driver.rating))}
                        </div>
                        <span className="rating-value">{driver.rating}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`status-badge ${driver.rating >= 4.8 ? 'excellent' : driver.rating >= 4.5 ? 'good' : 'average'}`}>
                        {driver.rating >= 4.8 ? 'Excellent' : driver.rating >= 4.5 ? 'Good' : 'Average'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="insights-section">
          <div className="section-header">
            <h3>Key Insights</h3>
          </div>
          <div className="insights-list">
            <div className="insight-card positive">
              <div className="insight-icon">📈</div>
              <div className="insight-content">
                <h4>Fuel Efficiency Improved</h4>
                <p>Average fuel consumption decreased by 5.2% compared to last month</p>
              </div>
            </div>
            <div className="insight-card warning">
              <div className="insight-icon">⚠️</div>
              <div className="insight-content">
                <h4>High Maintenance Costs</h4>
                <p>Vehicle maintenance costs increased by 15% this quarter</p>
              </div>
            </div>
            <div className="insight-card positive">
              <div className="insight-icon">🚚</div>
              <div className="insight-content">
                <h4>Optimal Utilization</h4>
                <p>Vehicle utilization rate reached 85%, exceeding target of 80%</p>
              </div>
            </div>
            <div className="insight-card info">
              <div className="insight-icon">🎯</div>
              <div className="insight-content">
                <h4>Route Optimization</h4>
                <p>New routes reduced average trip time by 18 minutes</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="report-actions">
        <button className="generate-btn">
          <FiBarChart2 />
          <span>Generate Custom Report</span>
        </button>
        <div className="report-types">
          <h4>Quick Reports</h4>
          <div className="type-buttons">
            <button className="type-btn">Daily Summary</button>
            <button className="type-btn">Weekly Performance</button>
            <button className="type-btn">Monthly Analysis</button>
            <button className="type-btn">Vehicle History</button>
            <button className="type-btn">Driver Reports</button>
            <button className="type-btn">Fuel Reports</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
