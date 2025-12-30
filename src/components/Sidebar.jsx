import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  FiHome, 
  FiMap, 
  FiPlay, 
  FiBell, 
  FiClock,
  FiTruck,
  FiBarChart2,
  FiMenu,
  FiX,
  FiSun,
  FiMoon,
  FiSettings,
  FiUser,
  FiLogOut,
  FiHelpCircle,
  FiChevronRight,
  FiChevronLeft
} from 'react-icons/fi';
import './Sidebar.css';

const Sidebar = ({ 
  collapsed, 
  toggleSidebar, 
  theme, 
  setTheme,
  user = { name: 'Admin', role: 'Administrator' },
  onLogout
}) => {
  const location = useLocation();
  const [isHovering, setIsHovering] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Nav items with additional metadata
  const navItems = [
    { 
      path: '/', 
      icon: <FiHome />, 
      label: 'Dashboard',
      badge: null,
      beta: false
    },
    { 
      path: '/live-tracking', 
      icon: <FiMap />, 
      label: 'Live Tracking',
      badge: '3',
      badgeColor: 'danger',
      beta: false
    },
    { 
      path: '/route-playback', 
      icon: <FiPlay />, 
      label: 'Route Playback',
      badge: null,
      beta: false
    },
    { 
      path: '/alerts', 
      icon: <FiBell />, 
      label: 'Alerts',
      badge: '12',
      badgeColor: 'warning',
      beta: false
    },
    { 
      path: '/history', 
      icon: <FiClock />, 
      label: 'History',
      badge: null,
      beta: false
    },
    { 
      path: '/vehicles', 
      icon: <FiTruck />, 
      label: 'Vehicles',
      badge: '5',
      badgeColor: 'info',
      beta: false
    },
    { 
      path: '/reports', 
      icon: <FiBarChart2 />, 
      label: 'Reports',
      badge: null,
      beta: true
    },
    { 
      path: '/settings', 
      icon: <FiSettings />, 
      label: 'Settings',
      badge: null,
      beta: false
    },
  ];

  // Close mobile sidebar when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      const sidebar = document.querySelector('.sidebar');
      const toggleBtn = document.querySelector('.sidebar-toggle');
      
      if (sidebar && 
          !sidebar.contains(event.target) && 
          !toggleBtn?.contains(event.target) &&
          mobileOpen) {
        setMobileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [mobileOpen]);

  // Close mobile sidebar when route changes
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Toggle sidebar for mobile
  const handleMobileToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  // Handle item hover
  const handleItemHover = (index) => {
    if (collapsed) {
      setIsHovering(true);
    }
  };

  const handleItemLeave = () => {
    setIsHovering(false);
  };

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div 
          className="sidebar-overlay" 
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile toggle button */}
      <button 
        className="sidebar-toggle mobile-only"
        onClick={handleMobileToggle}
        aria-label="Toggle sidebar"
      >
        <FiMenu />
      </button>

      <aside 
        className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}
        onMouseEnter={() => collapsed && setIsHovering(true)}
        onMouseLeave={() => collapsed && setIsHovering(false)}
      >
        <div className="sidebar-header">
          <button 
            className="toggle-btn" 
            onClick={toggleSidebar}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <FiChevronRight /> : <FiChevronLeft />}
          </button>
          
          {(!collapsed || isHovering) && (
            <div className="logo">
              <span className="logo-icon">🚚</span>
              <div className="logo-text">
                <h2 className="logo-title">TrackWise</h2>
                <span className="logo-subtitle">Fleet Management</span>
              </div>
            </div>
          )}
          
          {/* Mobile close button */}
          <button 
            className="mobile-close-btn"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          >
            <FiX />
          </button>
        </div>

        {/* User profile */}
        <div className="sidebar-profile">
          <div className="profile-avatar">
            <FiUser />
          </div>
          {(!collapsed || isHovering) && (
            <div className="profile-info">
              <h3 className="profile-name">{user.name}</h3>
              <span className="profile-role">{user.role}</span>
            </div>
          )}
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item, index) => {
            
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive: navIsActive }) => 
                  `nav-item ${navIsActive ? 'active' : ''}`
                }
                onMouseEnter={() => handleItemHover(index)}
                onMouseLeave={handleItemLeave}
                title={collapsed ? item.label : ''}
              >
                <span className="nav-icon-container">
                  <span className="nav-icon">{item.icon}</span>
                  {item.badge && (
                    <span className={`nav-badge badge-${item.badgeColor || 'info'}`}>
                      {item.badge}
                    </span>
                  )}
                  {item.beta && (
                    <span className="nav-beta">BETA</span>
                  )}
                </span>
                
                {(!collapsed || isHovering) && (
                  <>
                    <span className="nav-label">{item.label}</span>
                    {item.beta && (
                      <span className="nav-beta-label">BETA</span>
                    )}
                  </>
                )}

                {/* Tooltip for collapsed state */}
                {collapsed && !isHovering && (
                  <div className="nav-tooltip">
                    {item.label}
                    {item.badge && (
                      <span className="tooltip-badge">{item.badge}</span>
                    )}
                  </div>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          {/* Theme toggle */}
          <button 
            className="footer-btn theme-toggle"
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            title="Toggle theme"
          >
            <span className="footer-icon">
              {theme === 'light' ? <FiMoon /> : <FiSun />}
            </span>
            {(!collapsed || isHovering) && (
              <span className="footer-label">
                Switch to {theme === 'light' ? 'Dark' : 'Light'}
              </span>
            )}
          </button>

          {/* Help/Support */}
          <button 
            className="footer-btn help-btn"
            onClick={() => window.open('/help', '_blank')}
            title="Help & Support"
          >
            <span className="footer-icon">
              <FiHelpCircle />
            </span>
            {(!collapsed || isHovering) && (
              <span className="footer-label">Help & Support</span>
            )}
          </button>

          {/* Logout */}
          {onLogout && (
            <button 
              className="footer-btn logout-btn"
              onClick={onLogout}
              title="Logout"
            >
              <span className="footer-icon">
                <FiLogOut />
              </span>
              {(!collapsed || isHovering) && (
                <span className="footer-label">Logout</span>
              )}
            </button>
          )}

          {/* Version info */}
          {(!collapsed || isHovering) && (
            <div className="version-info">
              <span className="version-label">v1.2.3</span>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

// Default props
Sidebar.defaultProps = {
  collapsed: false,
  theme: 'light',
  user: {
    name: 'Administrator',
    role: 'System Admin'
  },
  setTheme: () => {},
  toggleSidebar: () => {},
  onLogout: null,
};

export default Sidebar;