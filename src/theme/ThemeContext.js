import React, { createContext, useState, useEffect } from 'react';
import { Appearance } from 'react-native';
import { lightColors, darkColors } from './colors';
import { loadTheme, saveTheme } from '../utils/settingsStorage';

export const ThemeContext = createContext({
  theme: 'Dark',
  setTheme: () => { },
  colors: darkColors,
});

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState('System');
  const [colors, setColors] = useState(() => Appearance.getColorScheme() === 'dark' ? darkColors : lightColors);

  // Load saved theme on mount
  useEffect(() => {
    loadSavedTheme();
  }, []);

  const loadSavedTheme = async () => {
    const savedTheme = await loadTheme();
    setThemeState(savedTheme);
  };

  // Update colors when theme changes
  useEffect(() => {
    updateColors(theme);
  }, [theme]);

  const updateColors = theme => {
    if (theme === 'System') {
      const systemTheme = Appearance.getColorScheme();
      setColors(systemTheme === 'dark' ? darkColors : lightColors);
    } else if (theme === 'Dark') {
      setColors(darkColors);
    } else {
      setColors(lightColors);
    }
  };

  // Listen to system changes when "System" is selected
  useEffect(() => {
    const listener = Appearance.addChangeListener(({ colorScheme }) => {
      if (theme === 'System') {
        setColors(colorScheme === 'dark' ? darkColors : lightColors);
      }
    });
    return () => listener.remove();
  }, [theme]);

  // Wrapper to persist theme changes
  const setTheme = newTheme => {
    setThemeState(newTheme);
    saveTheme(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};
