import React, {createContext, useState, useEffect, useMemo, useRef} from 'react';
import {AppState, NativeModules, Platform, useColorScheme} from 'react-native';
import {darkColors} from './colors';
import {resolveTheme} from './dynamicColors';
import {loadTheme, saveTheme} from '../utils/settingsStorage';

export const ThemeContext = createContext({
  theme: 'System',
  setTheme: () => {},
  colors: darkColors,
  isDark: true,
  dynamicAvailable: false,
});

export const ThemeProvider = ({children}) => {
  const [theme, setThemeState] = useState('System');
  const [palettes, setPalettes] = useState(null);
  const scheme = useColorScheme();
  const userChangedTheme = useRef(false);
  const dynamicAvailable = Platform.OS === 'android' && Number(Platform.Version) >= 31 &&
    typeof NativeModules.DynamicColors?.getPalettes === 'function';

  useEffect(() => {
    let mounted = true;
    loadTheme().then(saved => {
      if (mounted && !userChangedTheme.current) {
        setThemeState(saved === 'Dynamic' && !dynamicAvailable ? 'System' : saved);
      }
    });
    return () => { mounted = false; };
  }, [dynamicAvailable]);

  useEffect(() => {
    if (!dynamicAvailable || theme !== 'Dynamic') return;
    let mounted = true;
    let generation = 0;
    const refresh = async () => {
      const request = ++generation;
      try {
        const result = await NativeModules.DynamicColors.getPalettes();
        if (mounted && request === generation) setPalettes(result);
      } catch (_) {
        if (mounted && request === generation) setPalettes(null);
      }
    };
    refresh();
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') refresh();
    });
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, [dynamicAvailable, theme, scheme]);

  const {isDark, colors} = useMemo(() => resolveTheme(theme, scheme, palettes), [theme, scheme, palettes]);

  const setTheme = newTheme => {
    userChangedTheme.current = true;
    setThemeState(newTheme);
    saveTheme(newTheme);
  };

  return (
    <ThemeContext.Provider value={{theme, setTheme, colors, isDark, dynamicAvailable}}>
      {children}
    </ThemeContext.Provider>
  );
};
