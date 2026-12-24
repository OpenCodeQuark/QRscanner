import 'react-native-gesture-handler';
import React, {useContext} from 'react';
import {StatusBar} from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import RootNavigator from './src/navigation/RootNavigator';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ThemeProvider, ThemeContext } from './src/theme/ThemeContext';
import { CameraPermissionProvider } from './src/theme/CameraPermissionContext';
import { ToastNotification } from './src/components/ToastNotification';

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <CameraPermissionProvider>
          <ThemedApp />
        </CameraPermissionProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}


function ThemedApp() {
  const {colors, isDark} = useContext(ThemeContext);
  const baseTheme = isDark ? DarkTheme : DefaultTheme;
  const navigationTheme = {...baseTheme, colors: {...baseTheme.colors,
    primary: colors.primary, background: colors.backgroundDark,
    card: colors.cardDark, text: colors.textPrimary, border: colors.divider,
    notification: colors.error,
  }};
  return (
    <SafeAreaView style={{flex: 1, backgroundColor: colors.backgroundDark}} edges={['top', 'right', 'left', 'bottom']}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <NavigationContainer theme={navigationTheme}>
        <RootNavigator />
      </NavigationContainer>
      <ToastNotification />
    </SafeAreaView>
  );
}
