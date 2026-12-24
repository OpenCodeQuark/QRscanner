import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import RootNavigator from './src/navigation/RootNavigator';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ThemeProvider } from './src/theme/ThemeContext';
import { ToastNotification } from './src/components/ToastNotification';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={{ flex: 1, backgroundColor: 'black' }}
        edges={['top', 'right', 'left', 'bottom']}>
        <ThemeProvider>
          <NavigationContainer>
            <RootNavigator />
          </NavigationContainer>
          <ToastNotification />
        </ThemeProvider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

