// utils/themeUtils.js

/**
 * Theme utilities for managing application themes
 */

// Available themes
export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
  AUTO: 'auto'
};

// Validate theme
export const isValidTheme = (theme) => {
  return Object.values(THEMES).includes(theme);
};

// Get available themes
export const getAvailableThemes = () => {
  return Object.values(THEMES);
};

// Get system theme
export const getSystemTheme = () => {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return THEMES.LIGHT;
  }
  
  return window.matchMedia('(prefers-color-scheme: dark)').matches 
    ? THEMES.DARK 
    : THEMES.LIGHT;
};

// Get initial theme with fallbacks
export const getInitialTheme = (storageKey = 'theme') => {
  if (typeof window === 'undefined') {
    return THEMES.LIGHT;
  }

  try {
    // Check localStorage
    const storedTheme = localStorage.getItem(storageKey);
    if (storedTheme && isValidTheme(storedTheme)) {
      if (storedTheme === THEMES.AUTO) {
        return getSystemTheme();
      }
      return storedTheme;
    }
  } catch (error) {
    console.warn('Failed to read theme from localStorage:', error);
  }

  // Fall back to system preference
  return getSystemTheme();
};

// Save theme to storage
export const saveTheme = (theme, storageKey = 'theme') => {
  if (typeof window === 'undefined') return;
  
  try {
    if (theme === getSystemTheme()) {
      // If theme matches system theme, store 'auto'
      localStorage.setItem(storageKey, THEMES.AUTO);
    } else {
      localStorage.setItem(storageKey, theme);
    }
  } catch (error) {
    console.error('Failed to save theme to localStorage:', error);
    // Fallback to sessionStorage or cookies if needed
    try {
      sessionStorage.setItem(storageKey, theme);
    } catch (err) {
      console.error('Failed to save theme to sessionStorage:', err);
    }
  }
};

// Apply theme to document
export const applyTheme = (theme) => {
  if (typeof document === 'undefined') return;
  
  const root = document.documentElement;
  
  // Remove all theme classes
  root.classList.remove(THEMES.LIGHT, THEMES.DARK);
  
  // Set data-theme attribute
  root.setAttribute('data-theme', theme);
  
  // Add theme class
  root.classList.add(theme);
  
  // Set meta theme-color for mobile browsers
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    metaThemeColor.setAttribute(
      'content',
      theme === THEMES.DARK ? '#1a1a1a' : '#ffffff'
    );
  }
  
  // Dispatch custom event for theme change
  const event = new CustomEvent('themechange', { detail: { theme } });
  window.dispatchEvent(event);
};

// Toggle between light and dark themes
export const toggleTheme = (currentTheme) => {
  if (currentTheme === THEMES.AUTO) {
    const systemTheme = getSystemTheme();
    return systemTheme === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK;
  }
  
  return currentTheme === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK;
};

// Listen for system theme changes
export const addSystemThemeListener = (callback) => {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return () => {};
  }
  
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  
  const handleChange = (e) => {
    const newTheme = e.matches ? THEMES.DARK : THEMES.LIGHT;
    callback(newTheme);
  };
  
  // Add listener (modern API)
  if (mediaQuery.addEventListener) {
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  } 
  // Fallback for older browsers
  else if (mediaQuery.addListener) {
    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }
  
  return () => {};
};

// Check if theme is currently dark
export const isDarkTheme = (theme) => {
  if (theme === THEMES.AUTO) {
    return getSystemTheme() === THEMES.DARK;
  }
  return theme === THEMES.DARK;
};

// Check if theme is currently light
export const isLightTheme = (theme) => {
  if (theme === THEMES.AUTO) {
    return getSystemTheme() === THEMES.LIGHT;
  }
  return theme === THEMES.LIGHT;
};

// Get theme color for specific element
export const getThemeColor = (element, cssVariable) => {
  if (typeof window === 'undefined') return null;
  
  const computedStyle = window.getComputedStyle(element);
  return computedStyle.getPropertyValue(cssVariable).trim();
};

export const themeUtils = {
  THEMES,
  isValidTheme,
  getAvailableThemes,
  getSystemTheme,
  getInitialTheme,
  saveTheme,
  applyTheme,
  toggleTheme,
  addSystemThemeListener,
  isDarkTheme,
  isLightTheme,
  getThemeColor,
};