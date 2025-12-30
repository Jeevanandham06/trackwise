import React, { createContext, useState, useContext, useEffect, useCallback, useMemo } from 'react';
import { themeUtils } from '../utils/themeUtils';

const ThemeContext = createContext();

/**
 * Custom hook to access theme context
 * @returns {Object} Theme context with theme, toggleTheme, setTheme, and isLoading
 */
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

/**
 * Theme Provider component
 * @param {Object} props
 * @param {React.ReactNode} props.children - Child components
 * @param {string} [props.defaultTheme] - Default theme (overrides system preference)
 * @param {boolean} [props.enableSystemPreference] - Whether to respect system theme changes
 * @param {Function} [props.onThemeChange] - Callback when theme changes
 * @returns {JSX.Element} ThemeProvider component
 */
export const ThemeProvider = ({ 
  children, 
  defaultTheme,
  enableSystemPreference = true,
  onThemeChange,
  storageKey = 'theme'
}) => {
  const [theme, setThemeState] = useState(() => {
    // Priority: 1. defaultTheme prop, 2. stored theme, 3. system preference
    if (defaultTheme && themeUtils.isValidTheme(defaultTheme)) {
      return defaultTheme;
    }
    return themeUtils.getInitialTheme(storageKey);
  });
  
  const [isLoading, setIsLoading] = useState(true);
  const [systemTheme, setSystemTheme] = useState(themeUtils.getSystemTheme());

  // Apply theme to document and storage
  const applyTheme = useCallback((newTheme, options = {}) => {
    const { skipStorage = false, skipApply = false } = options;
    
    if (!themeUtils.isValidTheme(newTheme)) {
      console.warn(`Invalid theme: ${newTheme}. Using 'light' instead.`);
      newTheme = 'light';
    }

    if (!skipApply) {
      themeUtils.applyTheme(newTheme);
    }
    
    if (!skipStorage) {
      try {
        themeUtils.saveTheme(newTheme, storageKey);
      } catch (error) {
        console.error('Failed to save theme to storage:', error);
      }
    }
    
    if (onThemeChange) {
      onThemeChange(newTheme);
    }
    
    return newTheme;
  }, [onThemeChange, storageKey]);

  // Toggle between light and dark themes
  const toggleTheme = useCallback(() => {
    const newTheme = themeUtils.toggleTheme(theme);
    setThemeState(newTheme);
    applyTheme(newTheme);
  }, [theme, applyTheme]);

  // Set specific theme
  const setTheme = useCallback((newTheme, options = {}) => {
    if (!themeUtils.isValidTheme(newTheme)) {
      console.warn(`Invalid theme: ${newTheme}. Valid themes are: light, dark, auto`);
      return;
    }
    
    if (newTheme === 'auto') {
      // When setting to auto, use system theme
      const systemTheme = themeUtils.getSystemTheme();
      setThemeState('auto');
      applyTheme(systemTheme, { ...options, skipStorage: true });
    } else {
      setThemeState(newTheme);
      applyTheme(newTheme, options);
    }
  }, [applyTheme]);

  // Handle system theme changes
  const handleSystemThemeChange = useCallback((newSystemTheme) => {
    setSystemTheme(newSystemTheme);
    
    // Only update if current theme is 'auto' or if system preference is enabled
    if (enableSystemPreference && (theme === 'auto' || !localStorage.getItem(storageKey))) {
      setThemeState('auto');
      applyTheme(newSystemTheme, { skipStorage: true });
    }
  }, [theme, enableSystemPreference, applyTheme, storageKey]);

  // Initialize theme on mount
  useEffect(() => {
    const initTheme = async () => {
      try {
        // Apply initial theme
        applyTheme(theme, { skipStorage: true });
        
        // Listen for system theme changes if enabled
        let cleanup;
        if (enableSystemPreference) {
          cleanup = themeUtils.addSystemThemeListener(handleSystemThemeChange);
        }
        
        // Add transition class for smooth theme changes
        document.documentElement.classList.add('theme-transition');
        
        // Remove loading state
        setIsLoading(false);
        
        // Remove transition class after initial load
        setTimeout(() => {
          document.documentElement.classList.remove('theme-transition');
        }, 300);
        
        return cleanup;
      } catch (error) {
        console.error('Failed to initialize theme:', error);
        setIsLoading(false);
      }
    };

    const cleanup = initTheme();
    
    return () => {
      if (cleanup && typeof cleanup.then === 'function') {
        cleanup.then(fn => fn && fn());
      } else if (typeof cleanup === 'function') {
        cleanup();
      }
    };
  }, [applyTheme, handleSystemThemeChange, enableSystemPreference, theme]);

  // Add CSS transition for theme changes (except during initial load)
  useEffect(() => {
    if (!isLoading) {
      document.documentElement.classList.add('theme-transition');
      
      const timer = setTimeout(() => {
        document.documentElement.classList.remove('theme-transition');
      }, 300);
      
      return () => clearTimeout(timer);
    }
  }, [theme, isLoading]);

  // Context value memoized for performance
  const contextValue = useMemo(() => ({
    theme,
    systemTheme,
    toggleTheme,
    setTheme,
    isLoading,
    isDark: theme === 'dark' || (theme === 'auto' && systemTheme === 'dark'),
    isLight: theme === 'light' || (theme === 'auto' && systemTheme === 'light'),
    themeConfig: {
      storageKey,
      enableSystemPreference,
      availableThemes: themeUtils.getAvailableThemes()
    }
  }), [theme, systemTheme, toggleTheme, setTheme, isLoading, storageKey, enableSystemPreference]);

  // Render loading state if needed
  if (isLoading) {
    return (
      <div className="theme-loading" style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'var(--bg-primary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
      }}>
        <div className="theme-loading-spinner"></div>
      </div>
    );
  }

  return (
    <ThemeContext.Provider value={contextValue}>
      <div data-theme={theme} data-theme-mode={theme === 'auto' ? systemTheme : theme}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
};

// Add CSS for theme transitions
const style = document.createElement('style');
style.textContent = `
  .theme-transition *,
  .theme-transition *::before,
  .theme-transition *::after {
    transition: background-color 300ms ease,
                border-color 300ms ease,
                color 300ms ease,
                box-shadow 300ms ease,
                fill 300ms ease,
                stroke 300ms ease !important;
    transition-delay: 0ms !important;
  }
  
  .theme-loading-spinner {
    width: 40px;
    height: 40px;
    border: 3px solid var(--border-color);
    border-top-color: var(--primary-color);
    border-radius: 50%;
    animation: theme-spin 1s linear infinite;
  }
  
  @keyframes theme-spin {
    to { transform: rotate(360deg); }
  }
  
  @media (prefers-reduced-motion: reduce) {
    .theme-transition *,
    .theme-transition *::before,
    .theme-transition *::after {
      transition: none !important;
    }
  }
`;

// Only add style once
if (!document.getElementById('theme-transition-styles')) {
  style.id = 'theme-transition-styles';
  document.head.appendChild(style);
}

// Default export for convenience
export default ThemeContext;