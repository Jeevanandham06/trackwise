import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  FiAlertTriangle,
  FiClock,
  FiFilter,
  FiBell,
  FiMapPin,
  FiNavigation,
  FiChevronRight,
  FiCheck,
  FiCheckCircle,
  FiXCircle,
  FiZap,
  FiDroplet,
  FiTool,
  FiPlay,
  FiStopCircle,
  FiExternalLink
} from 'react-icons/fi';
import { useAlerts } from '../hooks/useAlerts';
import './Alerts.css';

const Alerts = () => {
  const {
    alerts,
    selectedAlert,
    setSelectedAlert,
    loading,
    error,
    stats,
    markAsRead,
    markAsResolved,
    acknowledgeAlert,
    deleteAlert,
    markAllAsRead,
    getAlertsBySeverity,
    getRecentAlerts,
    formatAlert
  } = useAlerts();

  // Local state for UI
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('timestamp');
  const [sortOrder, setSortOrder] = useState('desc');
  const [showResolved, setShowResolved] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'grid'

  // Alert type icons mapping
  const ALERT_ICONS = useMemo(() => ({
    speed: <FiNavigation />,
    'hard_acceleration': <FiZap />,
    'hard_braking': <FiStopCircle />,
    fuel: <FiDroplet />,
    'geo_fence': <FiMapPin />,
    maintenance: <FiTool />,
    ignition: <FiPlay />,
    'tire_pressure': <FiAlertTriangle />,
    battery: <FiZap />,
    'engine_fault': <FiTool />,
    default: <FiBell />
  }), []);

  // Severity color mapping
  const SEVERITY_COLORS = useMemo(() => ({
    critical: '#DC2626',
    high: '#EF4444',
    medium: '#F59E0B',
    low: '#10B981',
    info: '#3B82F6'
  }), []);

  // Severity labels
  const SEVERITY_LABELS = useMemo(() => ({
    critical: 'Critical',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
    info: 'Info'
  }), []);


  // Get alert icon
  const getAlertIcon = useCallback((type) => {
    return ALERT_ICONS[type] || ALERT_ICONS.default;
  }, [ALERT_ICONS]);

  // Get severity color
  const getSeverityColor = useCallback((severity) => {
    return SEVERITY_COLORS[severity] || SEVERITY_COLORS.info;
  }, [SEVERITY_COLORS]);

  // Get severity label
  const getSeverityLabel = useCallback((severity) => {
    return SEVERITY_LABELS[severity] || 'Info';
  }, [SEVERITY_LABELS]);
  // Filter alerts based on active filters
  const filteredAlerts = useMemo(() => {
    let filtered = [...alerts];

    // Filter by status
    if (activeFilter === 'unread') {
      filtered = filtered.filter(alert => alert.status === 'unread');
    } else if (activeFilter === 'read') {
      filtered = filtered.filter(alert => alert.status === 'read');
    } else if (activeFilter === 'resolved') {
      filtered = filtered.filter(alert => alert.status === 'resolved');
    }

    // Filter by show resolved toggle
    if (!showResolved) {
      filtered = filtered.filter(alert => alert.status !== 'resolved');
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(alert =>
        alert.title?.toLowerCase().includes(query) ||
        alert.description?.toLowerCase().includes(query) ||
        alert.vehicleName?.toLowerCase().includes(query) ||
        alert.driverName?.toLowerCase().includes(query) ||
        alert.type?.toLowerCase().includes(query)
      );
    }

    // Sort alerts
    filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      // Handle dates
      if (sortBy === 'timestamp' || sortBy.includes('At')) {
        aValue = new Date(aValue || 0);
        bValue = new Date(bValue || 0);
      }

      // Handle severity sorting
      if (sortBy === 'severity') {
        const severityOrder = { critical: 5, high: 4, medium: 3, low: 2, info: 1 };
        aValue = severityOrder[a.severity] || 0;
        bValue = severityOrder[b.severity] || 0;
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }, [alerts, activeFilter, searchQuery, sortBy, sortOrder, showResolved]);

  // Handle mark as read
  const handleMarkAsRead = useCallback(async (id) => {
    try {
      await markAsRead(id);
      // Refresh alerts if selected alert was marked as read
      if (selectedAlert?.id === id) {
        const updatedAlert = alerts.find(a => a.id === id);
        setSelectedAlert(updatedAlert);
      }
    } catch (error) {
      console.error('Failed to mark alert as read:', error);
    }
  }, [markAsRead, selectedAlert, alerts, setSelectedAlert]);

  // Handle mark as resolved
  const handleMarkAsResolved = useCallback(async (id) => {
    try {
      await markAsResolved(id);
      if (selectedAlert?.id === id) {
        const updatedAlert = alerts.find(a => a.id === id);
        setSelectedAlert(updatedAlert);
      }
    } catch (error) {
      console.error('Failed to mark alert as resolved:', error);
    }
  }, [markAsResolved, selectedAlert, alerts, setSelectedAlert]);

  // Handle acknowledge alert
  const handleAcknowledgeAlert = useCallback(async (id) => {
    try {
      await acknowledgeAlert(id);
      if (selectedAlert?.id === id) {
        const updatedAlert = alerts.find(a => a.id === id);
        setSelectedAlert(updatedAlert);
      }
    } catch (error) {
      console.error('Failed to acknowledge alert:', error);
    }
  }, [acknowledgeAlert, selectedAlert, alerts, setSelectedAlert]);

  // Handle delete alert
  const handleDeleteAlert = useCallback(async (id) => {
    if (window.confirm('Are you sure you want to delete this alert? This action cannot be undone.')) {
      try {
        await deleteAlert(id);
        if (selectedAlert?.id === id) {
          setSelectedAlert(null);
        }
      } catch (error) {
        console.error('Failed to delete alert:', error);
      }
    }
  }, [deleteAlert, selectedAlert, setSelectedAlert]);

  // Handle mark all as read
  const handleMarkAllAsRead = useCallback(async () => {
    if (window.confirm('Mark all alerts as read?')) {
      try {
        await markAllAsRead();
      } catch (error) {
        console.error('Failed to mark all alerts as read:', error);
      }
    }
  }, [markAllAsRead]);

  // Select alert handler
  const handleSelectAlert = useCallback((alert) => {
    setSelectedAlert(alert);
    
    // Auto-mark as read if unread
    if (alert.status === 'unread') {
      handleMarkAsRead(alert.id);
    }
  }, [setSelectedAlert, handleMarkAsRead]);

  // Get formatted selected alert
  const formattedSelectedAlert = useMemo(() => {
    if (!selectedAlert) return null;
    return formatAlert(selectedAlert);
  }, [selectedAlert, formatAlert]);

  // Get alerts by severity for stats
  const severityStats = useMemo(() => {
    const stats = {
      critical: getAlertsBySeverity('critical').length,
      high: getAlertsBySeverity('high').length,
      medium: getAlertsBySeverity('medium').length,
      low: getAlertsBySeverity('low').length,
      info: getAlertsBySeverity('info').length
    };
    return stats;
  }, [getAlertsBySeverity]);

  // Get recent alerts (last 24 hours)
  const recentAlerts = useMemo(() => {
    return getRecentAlerts(24);
  }, [getRecentAlerts]);

  // Handle clear filters
  const handleClearFilters = useCallback(() => {
    setActiveFilter('all');
    setSearchQuery('');
    setShowResolved(false);
  }, []);

  // Initialize with first alert if none selected
  useEffect(() => {
    if (filteredAlerts.length > 0 && !selectedAlert) {
      setSelectedAlert(filteredAlerts[0]);
    }
  }, [filteredAlerts, selectedAlert, setSelectedAlert]);

  // Loading state
  if (loading && alerts.length === 0) {
    return (
      <div className="alerts-loading">
        <div className="loading-spinner"></div>
        <p>Loading alerts...</p>
      </div>
    );
  }

  // Error state
  if (error && alerts.length === 0) {
    return (
      <div className="alerts-error">
        <FiAlertTriangle className="error-icon" />
        <h3>Error Loading Alerts</h3>
        <p>{error}</p>
        <button 
          className="retry-btn"
          onClick={() => window.location.reload()}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="alerts">
      {/* Header */}
      <div className="alerts-header">
        <div className="header-left">
          <h1>Alerts & Notifications</h1>
          <p className="subtitle">
            Monitor and manage vehicle alerts in real-time
            {recentAlerts.length > 0 && (
              <span className="recent-count">
                {recentAlerts.length} new in last 24h
              </span>
            )}
          </p>
        </div>
        
        <div className="header-right">
          <div className="quick-actions">
            <button 
              className="action-btn mark-all-read"
              onClick={handleMarkAllAsRead}
              disabled={alerts.filter(a => a.status === 'unread').length === 0}
            >
              <FiCheck /> Mark All Read
            </button>
            <button 
              className="action-btn refresh"
              onClick={() => window.location.reload()}
            >
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="alerts-stats-grid">
        <div className="stat-card total">
          <div className="stat-content">
            <h3>{stats.total}</h3>
            <p>Total Alerts</p>
          </div>
          <FiBell className="stat-icon" />
        </div>
        
        <div className="stat-card unread">
          <div className="stat-content">
            <h3>{stats.unread}</h3>
            <p>Unread</p>
          </div>
          <FiAlertTriangle className="stat-icon" />
        </div>
        
        <div className="stat-card high-priority">
          <div className="stat-content">
            <h3>{stats.high}</h3>
            <p>High Priority</p>
          </div>
          <FiNavigation className="stat-icon" />
        </div>
        
        <div className="stat-card today">
          <div className="stat-content">
            <h3>{stats.today}</h3>
            <p>Today</p>
          </div>
          <FiClock className="stat-icon" />
        </div>
      </div>

      {/* Filters & Controls */}
      <div className="filters-section">
        <div className="filter-controls">
          <div className="filter-group search-group">
            <input
              type="text"
              placeholder="Search alerts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
            {searchQuery && (
              <button 
                className="clear-search"
                onClick={() => setSearchQuery('')}
              >
                <FiXCircle />
              </button>
            )}
          </div>

          <div className="filter-group">
            <FiFilter className="filter-icon" />
            <select 
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Alerts</option>
              <option value="unread">Unread Only</option>
              <option value="read">Read Only</option>
              <option value="resolved">Resolved Only</option>
            </select>
          </div>

          <div className="filter-group">
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="sort-select"
            >
              <option value="timestamp">Sort by Time</option>
              <option value="severity">Sort by Severity</option>
              <option value="type">Sort by Type</option>
              <option value="vehicleName">Sort by Vehicle</option>
            </select>
            <button 
              className="sort-order-btn"
              onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
            </button>
          </div>

          <div className="filter-group toggle-group">
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={showResolved}
                onChange={(e) => setShowResolved(e.target.checked)}
                className="toggle-input"
              />
              <span className="toggle-slider"></span>
              Show Resolved
            </label>
          </div>

          {(searchQuery || activeFilter !== 'all' || showResolved) && (
            <button 
              className="clear-filters-btn"
              onClick={handleClearFilters}
            >
              Clear Filters
            </button>
          )}
        </div>

        <div className="view-controls">
          <div className="view-toggle">
            <button 
              className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              List View
            </button>
            <button 
              className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              Grid View
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="alerts-main-content">
        {/* Alerts List */}
        <div className={`alerts-list-container ${viewMode}`}>
          <div className="list-header">
            <h3>
              Alerts ({filteredAlerts.length})
              {searchQuery && ` for "${searchQuery}"`}
            </h3>
            <div className="severity-filters">
              {Object.entries(severityStats).map(([severity, count]) => (
                count > 0 && (
                  <button
                    key={severity}
                    className={`severity-filter ${severity}`}
                    onClick={() => setActiveFilter(severity)}
                    style={{ backgroundColor: getSeverityColor(severity) }}
                  >
                    {getSeverityLabel(severity)} ({count})
                  </button>
                )
              ))}
            </div>
          </div>

          {filteredAlerts.length === 0 ? (
            <div className="empty-alerts">
              <FiCheckCircle className="empty-icon" />
              <h4>No alerts found</h4>
              <p>Try adjusting your filters or search criteria</p>
              <button 
                className="reset-filters-btn"
                onClick={handleClearFilters}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="alerts-list-scroll">
              {filteredAlerts.map(alert => {
                const isSelected = selectedAlert?.id === alert.id;
                const formattedAlert = formatAlert(alert);
                
                return (
                  <div
                    key={alert.id}
                    className={`alert-item ${isSelected ? 'selected' : ''} ${alert.status} ${alert.severity}`}
                    onClick={() => handleSelectAlert(alert)}
                  >
                    <div 
                      className="severity-indicator"
                      style={{ backgroundColor: getSeverityColor(alert.severity) }}
                    />
                    
                    <div className="alert-item-content">
                      <div className="alert-item-header">
                        <div className="alert-type-badge">
                          {getAlertIcon(alert.type)}
                          <span>{alert.type.replace('_', ' ')}</span>
                        </div>
                        
                        <div className="alert-time">
                          <FiClock />
                          <span>{formattedAlert.formattedTime}</span>
                        </div>
                      </div>
                      
                      <h4 className="alert-title">{alert.title || alert.message}</h4>
                      
                      <div className="alert-item-details">
                        <div className="vehicle-info">
                          <strong>{alert.vehicleName}</strong>
                          {alert.driverName && ` • ${alert.driverName}`}
                        </div>
                        
                        {alert.location && (
                          <div className="location-info">
                            <FiMapPin />
                            <span>{alert.location}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="alert-item-footer">
                        <div className="alert-actions-mini">
                          {alert.status === 'unread' && (
                            <button 
                              className="mini-action-btn read"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMarkAsRead(alert.id);
                              }}
                              title="Mark as read"
                            >
                              <FiCheck />
                            </button>
                          )}
                          
                          {!alert.acknowledged && (
                            <button 
                              className="mini-action-btn acknowledge"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAcknowledgeAlert(alert.id);
                              }}
                              title="Acknowledge"
                            >
                              ✓
                            </button>
                          )}
                          
                          <button 
                            className="mini-action-btn delete"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteAlert(alert.id);
                            }}
                            title="Delete"
                          >
                            ×
                          </button>
                        </div>
                        
                        <div className={`status-badge ${alert.status}`}>
                          {alert.status}
                        </div>
                      </div>
                    </div>
                    
                    <FiChevronRight className="chevron-icon" />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Alert Details Panel */}
        <div className="alert-details-panel">
          {formattedSelectedAlert ? (
            <div className="details-card">
              <div className="details-header">
                <h3>Alert Details</h3>
                <div className="header-actions">
                  <button 
                    className="external-link-btn"
                    title="Open in new window"
                    onClick={() => window.open(`/alerts/${formattedSelectedAlert.id}`, '_blank')}
                  >
                    <FiExternalLink />
                  </button>
                </div>
              </div>
              
              <div className="severity-header">
                <div 
                  className="severity-tag"
                  style={{ backgroundColor: getSeverityColor(formattedSelectedAlert.severity) }}
                >
                  {getSeverityLabel(formattedSelectedAlert.severity)}
                </div>
                <div className="type-tag">
                  {getAlertIcon(formattedSelectedAlert.type)}
                  <span>{formattedSelectedAlert.type.replace('_', ' ')}</span>
                </div>
              </div>
              
              <div className="details-content">
                <div className="detail-section">
                  <h4 className="detail-title">Description</h4>
                  <p className="detail-text">{formattedSelectedAlert.description}</p>
                </div>
                
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>Vehicle</label>
                    <div className="detail-value">
                      <strong>{formattedSelectedAlert.vehicleName}</strong>
                    </div>
                  </div>
                  
                  <div className="detail-item">
                    <label>Driver</label>
                    <div className="detail-value">{formattedSelectedAlert.driverName || 'Not specified'}</div>
                  </div>
                  
                  <div className="detail-item">
                    <label>Time</label>
                    <div className="detail-value">
                      <FiClock />
                      <span>{formattedSelectedAlert.fullDate}</span>
                    </div>
                  </div>
                  
                  <div className="detail-item">
                    <label>Status</label>
                    <div className="detail-value">
                      <span className={`status-indicator ${formattedSelectedAlert.status}`}>
                        {formattedSelectedAlert.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>
                
                {formattedSelectedAlert.location && (
                  <div className="detail-section">
                    <h4 className="detail-title">Location</h4>
                    <div className="location-detail">
                      <FiMapPin />
                      <span>{formattedSelectedAlert.location}</span>
                    </div>
                  </div>
                )}
                
                {/* Speed Violation Details */}
                {formattedSelectedAlert.type === 'speed' && formattedSelectedAlert.speed && (
                  <div className="detail-section">
                    <h4 className="detail-title">Speed Details</h4>
                    <div className="speed-details">
                      <div className="speed-metric">
                        <div className="metric-label">Current Speed</div>
                        <div className="metric-value critical">{formattedSelectedAlert.speed} km/h</div>
                      </div>
                      <div className="speed-metric">
                        <div className="metric-label">Speed Limit</div>
                        <div className="metric-value">{formattedSelectedAlert.speedLimit || 80} km/h</div>
                      </div>
                      <div className="speed-metric">
                        <div className="metric-label">Over Limit</div>
                        <div className="metric-value warning">
                          {formattedSelectedAlert.speed - (formattedSelectedAlert.speedLimit || 80)} km/h
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Fuel Details */}
                {formattedSelectedAlert.type === 'fuel' && formattedSelectedAlert.fuelLevel && (
                  <div className="detail-section">
                    <h4 className="detail-title">Fuel Level</h4>
                    <div className="fuel-details">
                      <div className="fuel-bar-container">
                        <div 
                          className="fuel-bar"
                          style={{ width: `${formattedSelectedAlert.fuelLevel}%` }}
                        />
                      </div>
                      <div className="fuel-percentage">{formattedSelectedAlert.fuelLevel}%</div>
                    </div>
                  </div>
                )}
                
                {/* Additional Data */}
                {formattedSelectedAlert.additionalData && (
                  <div className="detail-section">
                    <h4 className="detail-title">Additional Information</h4>
                    <div className="additional-data">
                      {Object.entries(formattedSelectedAlert.additionalData).map(([key, value]) => (
                        <div key={key} className="data-item">
                          <span className="data-key">{key}:</span>
                          <span className="data-value">{String(value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="details-actions">
                <div className="action-group">
                  {formattedSelectedAlert.status === 'unread' && (
                    <button 
                      className="action-btn primary"
                      onClick={() => handleMarkAsRead(formattedSelectedAlert.id)}
                    >
                      <FiCheck /> Mark as Read
                    </button>
                  )}
                  
                  {!formattedSelectedAlert.acknowledged && (
                    <button 
                      className="action-btn secondary"
                      onClick={() => handleAcknowledgeAlert(formattedSelectedAlert.id)}
                    >
                      ✓ Acknowledge
                    </button>
                  )}
                  
                  {formattedSelectedAlert.status !== 'resolved' && (
                    <button 
                      className="action-btn success"
                      onClick={() => handleMarkAsResolved(formattedSelectedAlert.id)}
                    >
                      <FiCheckCircle /> Mark as Resolved
                    </button>
                  )}
                </div>
                
                <div className="action-group">
                  <button 
                    className="action-btn danger"
                    onClick={() => handleDeleteAlert(formattedSelectedAlert.id)}
                  >
                    Delete Alert
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="empty-details">
              <div className="empty-content">
                <FiAlertTriangle className="empty-icon" />
                <h4>No Alert Selected</h4>
                <p>Select an alert from the list to view details</p>
                {alerts.length === 0 && (
                  <p className="empty-subtext">No alerts available</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Alerts;