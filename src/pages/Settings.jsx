import React, { useState } from 'react';
import {
  FiSettings,
  FiBell,
  FiMapPin,
  FiShield,
  FiUsers,
  FiDatabase,
  FiGlobe,
  FiSave,
  FiRefreshCw
} from 'react-icons/fi';
import './Settings.css';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState({
    general: {
      companyName: 'TrackWise Logistics',
      timezone: 'Asia/Kolkata',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '24h',
      language: 'en',
      autoRefresh: true,
      refreshInterval: 30
    },
    notifications: {
      emailAlerts: true,
      smsAlerts: false,
      pushNotifications: true,
      speedAlerts: true,
      geoFenceAlerts: true,
      maintenanceAlerts: true,
      lowFuelAlerts: true
    },
    map: {
      defaultZoom: 12,
      showTraffic: true,
      showLabels: true,
      mapProvider: 'mapmyindia',
      theme: 'light'
    },
    security: {
      twoFactorAuth: false,
      sessionTimeout: 30,
      passwordExpiry: 90,
      loginNotifications: true
    },
    integrations: {
      googleMaps: false,
      weatherData: true,
      trafficData: true,
      apiEnabled: true
    }
  });

  const handleSettingChange = (category, key, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
  };

  const handleSaveSettings = () => {
    alert('Settings saved successfully!');
  };

  const handleResetSettings = () => {
    if (window.confirm('Are you sure you want to reset all settings to default?')) {
      setSettings({
        general: {
          companyName: 'TrackWise Logistics',
          timezone: 'Asia/Kolkata',
          dateFormat: 'DD/MM/YYYY',
          timeFormat: '24h',
          language: 'en',
          autoRefresh: true,
          refreshInterval: 30
        },
        notifications: {
          emailAlerts: true,
          smsAlerts: false,
          pushNotifications: true,
          speedAlerts: true,
          geoFenceAlerts: true,
          maintenanceAlerts: true,
          lowFuelAlerts: true
        },
        map: {
          defaultZoom: 12,
          showTraffic: true,
          showLabels: true,
          mapProvider: 'mapmyindia',
          theme: 'light'
        },
        security: {
          twoFactorAuth: false,
          sessionTimeout: 30,
          passwordExpiry: 90,
          loginNotifications: true
        },
        integrations: {
          googleMaps: false,
          weatherData: true,
          trafficData: true,
          apiEnabled: true
        }
      });
      alert('Settings reset to default!');
    }
  };

  const tabs = [
    { id: 'general', label: 'General', icon: <FiSettings /> },
    { id: 'notifications', label: 'Notifications', icon: <FiBell /> },
    { id: 'map', label: 'Map Settings', icon: <FiMapPin /> },
    { id: 'security', label: 'Security', icon: <FiShield /> },
    { id: 'integrations', label: 'Integrations', icon: <FiGlobe /> },
    { id: 'users', label: 'User Management', icon: <FiUsers /> },
    { id: 'data', label: 'Data Management', icon: <FiDatabase /> }
  ];

  const renderGeneralSettings = () => (
    <div className="settings-section">
      <h3>General Settings</h3>
      <div className="settings-grid">
        <div className="setting-item">
          <label>Company Name</label>
          <input
            type="text"
            value={settings.general.companyName}
            onChange={(e) => handleSettingChange('general', 'companyName', e.target.value)}
          />
        </div>
        <div className="setting-item">
          <label>Timezone</label>
          <select
            value={settings.general.timezone}
            onChange={(e) => handleSettingChange('general', 'timezone', e.target.value)}
          >
            <option value="Asia/Kolkata">IST (India)</option>
            <option value="America/New_York">EST (USA)</option>
            <option value="Europe/London">GMT (UK)</option>
            <option value="Asia/Dubai">GST (UAE)</option>
          </select>
        </div>
        <div className="setting-item">
          <label>Date Format</label>
          <select
            value={settings.general.dateFormat}
            onChange={(e) => handleSettingChange('general', 'dateFormat', e.target.value)}
          >
            <option value="DD/MM/YYYY">DD/MM/YYYY</option>
            <option value="MM/DD/YYYY">MM/DD/YYYY</option>
            <option value="YYYY-MM-DD">YYYY-MM-DD</option>
          </select>
        </div>
        <div className="setting-item">
          <label>Time Format</label>
          <select
            value={settings.general.timeFormat}
            onChange={(e) => handleSettingChange('general', 'timeFormat', e.target.value)}
          >
            <option value="24h">24-hour</option>
            <option value="12h">12-hour</option>
          </select>
        </div>
        <div className="setting-item">
          <label>Language</label>
          <select
            value={settings.general.language}
            onChange={(e) => handleSettingChange('general', 'language', e.target.value)}
          >
            <option value="en">English</option>
            <option value="hi">Hindi</option>
            <option value="es">Spanish</option>
          </select>
        </div>
        <div className="setting-item toggle">
          <div>
            <label>Auto Refresh</label>
            <p className="description">Automatically refresh data</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={settings.general.autoRefresh}
              onChange={(e) => handleSettingChange('general', 'autoRefresh', e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        </div>
        {settings.general.autoRefresh && (
          <div className="setting-item">
            <label>Refresh Interval (seconds)</label>
            <input
              type="range"
              min="10"
              max="300"
              step="10"
              value={settings.general.refreshInterval}
              onChange={(e) => handleSettingChange('general', 'refreshInterval', parseInt(e.target.value))}
            />
            <span className="range-value">{settings.general.refreshInterval}s</span>
          </div>
        )}
      </div>
    </div>
  );

  const renderNotificationSettings = () => (
    <div className="settings-section">
      <h3>Notification Settings</h3>
      <div className="settings-grid">
        <div className="setting-item toggle">
          <div>
            <label>Email Alerts</label>
            <p className="description">Receive notifications via email</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={settings.notifications.emailAlerts}
              onChange={(e) => handleSettingChange('notifications', 'emailAlerts', e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        </div>
        <div className="setting-item toggle">
          <div>
            <label>SMS Alerts</label>
            <p className="description">Receive notifications via SMS</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={settings.notifications.smsAlerts}
              onChange={(e) => handleSettingChange('notifications', 'smsAlerts', e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        </div>
        <div className="setting-item toggle">
          <div>
            <label>Push Notifications</label>
            <p className="description">Receive push notifications</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={settings.notifications.pushNotifications}
              onChange={(e) => handleSettingChange('notifications', 'pushNotifications', e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        </div>
        <div className="setting-item toggle">
          <div>
            <label>Speed Violation Alerts</label>
            <p className="description">Alert when speed limit is exceeded</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={settings.notifications.speedAlerts}
              onChange={(e) => handleSettingChange('notifications', 'speedAlerts', e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        </div>
        <div className="setting-item toggle">
          <div>
            <label>Geo-fence Alerts</label>
            <p className="description">Alert when vehicles enter/exit zones</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={settings.notifications.geoFenceAlerts}
              onChange={(e) => handleSettingChange('notifications', 'geoFenceAlerts', e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        </div>
        <div className="setting-item toggle">
          <div>
            <label>Maintenance Alerts</label>
            <p className="description">Alert for scheduled maintenance</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={settings.notifications.maintenanceAlerts}
              onChange={(e) => handleSettingChange('notifications', 'maintenanceAlerts', e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        </div>
        <div className="setting-item toggle">
          <div>
            <label>Low Fuel Alerts</label>
            <p className="description">Alert when fuel is below 20%</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={settings.notifications.lowFuelAlerts}
              onChange={(e) => handleSettingChange('notifications', 'lowFuelAlerts', e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        </div>
      </div>
    </div>
  );

  const renderMapSettings = () => (
    <div className="settings-section">
      <h3>Map Settings</h3>
      <div className="settings-grid">
        <div className="setting-item">
          <label>Default Zoom Level</label>
          <input
            type="range"
            min="1"
            max="18"
            value={settings.map.defaultZoom}
            onChange={(e) => handleSettingChange('map', 'defaultZoom', parseInt(e.target.value))}
          />
          <span className="range-value">{settings.map.defaultZoom}</span>
        </div>
        <div className="setting-item toggle">
          <div>
            <label>Show Traffic Data</label>
            <p className="description">Display real-time traffic information</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={settings.map.showTraffic}
              onChange={(e) => handleSettingChange('map', 'showTraffic', e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        </div>
        <div className="setting-item toggle">
          <div>
            <label>Show Map Labels</label>
            <p className="description">Display street names and landmarks</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={settings.map.showLabels}
              onChange={(e) => handleSettingChange('map', 'showLabels', e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        </div>
        <div className="setting-item">
          <label>Map Provider</label>
          <select
            value={settings.map.mapProvider}
            onChange={(e) => handleSettingChange('map', 'mapProvider', e.target.value)}
          >
            <option value="mapmyindia">MapMyIndia</option>
            <option value="google">Google Maps</option>
            <option value="openstreet">OpenStreetMap</option>
          </select>
        </div>
        <div className="setting-item">
          <label>Map Theme</label>
          <select
            value={settings.map.theme}
            onChange={(e) => handleSettingChange('map', 'theme', e.target.value)}
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="satellite">Satellite</option>
          </select>
        </div>
      </div>
    </div>
  );

  const renderSecuritySettings = () => (
    <div className="settings-section">
      <h3>Security Settings</h3>
      <div className="settings-grid">
        <div className="setting-item toggle">
          <div>
            <label>Two-Factor Authentication</label>
            <p className="description">Add an extra layer of security</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={settings.security.twoFactorAuth}
              onChange={(e) => handleSettingChange('security', 'twoFactorAuth', e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        </div>
        <div className="setting-item">
          <label>Session Timeout (minutes)</label>
          <select
            value={settings.security.sessionTimeout}
            onChange={(e) => handleSettingChange('security', 'sessionTimeout', parseInt(e.target.value))}
          >
            <option value="15">15 minutes</option>
            <option value="30">30 minutes</option>
            <option value="60">60 minutes</option>
            <option value="120">2 hours</option>
          </select>
        </div>
        <div className="setting-item">
          <label>Password Expiry (days)</label>
          <select
            value={settings.security.passwordExpiry}
            onChange={(e) => handleSettingChange('security', 'passwordExpiry', parseInt(e.target.value))}
          >
            <option value="30">30 days</option>
            <option value="60">60 days</option>
            <option value="90">90 days</option>
            <option value="180">180 days</option>
          </select>
        </div>
        <div className="setting-item toggle">
          <div>
            <label>Login Notifications</label>
            <p className="description">Receive email for new logins</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={settings.security.loginNotifications}
              onChange={(e) => handleSettingChange('security', 'loginNotifications', e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        </div>
      </div>
    </div>
  );

  const renderIntegrationSettings = () => (
    <div className="settings-section">
      <h3>Integration Settings</h3>
      <div className="settings-grid">
        <div className="setting-item toggle">
          <div>
            <label>Google Maps Integration</label>
            <p className="description">Enable Google Maps features</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={settings.integrations.googleMaps}
              onChange={(e) => handleSettingChange('integrations', 'googleMaps', e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        </div>
        <div className="setting-item toggle">
          <div>
            <label>Weather Data</label>
            <p className="description">Show weather conditions on map</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={settings.integrations.weatherData}
              onChange={(e) => handleSettingChange('integrations', 'weatherData', e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        </div>
        <div className="setting-item toggle">
          <div>
            <label>Traffic Data</label>
            <p className="description">Show real-time traffic updates</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={settings.integrations.trafficData}
              onChange={(e) => handleSettingChange('integrations', 'trafficData', e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        </div>
        <div className="setting-item toggle">
          <div>
            <label>API Access</label>
            <p className="description">Enable API for external systems</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={settings.integrations.apiEnabled}
              onChange={(e) => handleSettingChange('integrations', 'apiEnabled', e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        </div>
      </div>
    </div>
  );

  const renderUserManagement = () => (
    <div className="settings-section">
      <h3>User Management</h3>
      <div className="users-list">
        <div className="user-card">
          <div className="user-info">
            <div className="user-avatar">AD</div>
            <div>
              <h4>Admin User</h4>
              <p className="user-email">admin@trackwise.com</p>
              <span className="user-role admin">Administrator</span>
            </div>
          </div>
          <div className="user-actions">
            <button className="action-btn">Edit</button>
            <button className="action-btn danger">Disable</button>
          </div>
        </div>
        <div className="user-card">
          <div className="user-info">
            <div className="user-avatar">MU</div>
            <div>
              <h4>Manager User</h4>
              <p className="user-email">manager@trackwise.com</p>
              <span className="user-role manager">Manager</span>
            </div>
          </div>
          <div className="user-actions">
            <button className="action-btn">Edit</button>
            <button className="action-btn danger">Disable</button>
          </div>
        </div>
        <div className="user-card">
          <div className="user-info">
            <div className="user-avatar">OU</div>
            <div>
              <h4>Operator User</h4>
              <p className="user-email">operator@trackwise.com</p>
              <span className="user-role operator">Operator</span>
            </div>
          </div>
          <div className="user-actions">
            <button className="action-btn">Edit</button>
            <button className="action-btn danger">Disable</button>
          </div>
        </div>
      </div>
      <button className="add-user-btn">
        <FiUsers />
        <span>Add New User</span>
      </button>
    </div>
  );

  const renderDataManagement = () => (
    <div className="settings-section">
      <h3>Data Management</h3>
      <div className="data-actions">
        <div className="data-card">
          <h4>Export Data</h4>
          <p>Export all tracking data in various formats</p>
          <div className="export-options">
            <button className="export-btn">CSV</button>
            <button className="export-btn">Excel</button>
            <button className="export-btn">PDF</button>
            <button className="export-btn">JSON</button>
          </div>
        </div>
        <div className="data-card">
          <h4>Backup & Restore</h4>
          <p>Manage system backups and restore points</p>
          <div className="backup-actions">
            <button className="backup-btn">Create Backup</button>
            <button className="restore-btn">Restore Backup</button>
          </div>
        </div>
        <div className="data-card">
          <h4>Data Retention</h4>
          <p>Configure how long to keep tracking data</p>
          <div className="retention-settings">
            <select defaultValue="365">
              <option value="30">30 days</option>
              <option value="90">90 days</option>
              <option value="180">180 days</option>
              <option value="365">1 year</option>
              <option value="730">2 years</option>
            </select>
            <button className="apply-btn">Apply</button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'general': return renderGeneralSettings();
      case 'notifications': return renderNotificationSettings();
      case 'map': return renderMapSettings();
      case 'security': return renderSecuritySettings();
      case 'integrations': return renderIntegrationSettings();
      case 'users': return renderUserManagement();
      case 'data': return renderDataManagement();
      default: return renderGeneralSettings();
    }
  };

  return (
    <div className="settings">
      <div className="settings-header">
        <h1>Settings</h1>
        <div className="settings-actions">
          <button className="action-btn reset" onClick={handleResetSettings}>
            <FiRefreshCw />
            <span>Reset to Default</span>
          </button>
          <button className="action-btn save" onClick={handleSaveSettings}>
            <FiSave />
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      <div className="settings-container">
        <div className="settings-sidebar">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`sidebar-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="settings-content">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default Settings;
