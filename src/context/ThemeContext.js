import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    loadThemePreference();
  }, []);

  const loadThemePreference = async () => {
    try {
      const themePreference = await AsyncStorage.getItem('darkMode');
      if (themePreference !== null) {
        setIsDarkMode(JSON.parse(themePreference));
      }
    } catch (error) {
      console.error('Error loading theme preference:', error);
    }
  };

  const toggleDarkMode = async (value) => {
    try {
      setIsDarkMode(value);
      await AsyncStorage.setItem('darkMode', JSON.stringify(value));
    } catch (error) {
      console.error('Error saving theme preference:', error);
    }
  };

  const theme = {
    isDarkMode,
    toggleDarkMode,
    colors: isDarkMode ? {
      // Lighter Dark theme colors - Reduced darkness
      background: '#2D2D2D',       // Lighter than #121212
      surface: '#3A3A3A',          // Lighter than #1E1E1E
      card: '#454545',             // Lighter than #2D2D2D
      primary: '#BB86FC',
      secondary: '#03DAC6',
      text: '#FFFFFF',
      textSecondary: '#CCCCCC',    // Lighter gray
      border: '#555555',           // Lighter border
      error: '#CF6679',
      success: '#03DAC5',
    } : {
      // Light theme colors
      background: '#FFFFFF',
      surface: '#F8F9FA',
      card: '#FFFFFF',
      primary: '#007AFF',
      secondary: '#5856D6',
      text: '#1D1D1F',
      textSecondary: '#6C757D',
      border: '#E5E5E7',
      error: '#FF3B30',
      success: '#34C759',
    }
  };

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
};