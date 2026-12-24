import 'react-native-gesture-handler';
import React, {useContext} from 'react';
import {StatusBar} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import RootNavigator from './src/navigation/RootNavigator';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ThemeProvider, ThemeContext } from './src/theme/ThemeContext';
import { ToastNotification } from './src/components/ToastNotification';

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ThemedApp />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}


function ThemedApp() {
  const {colors} = useContext(ThemeContext);
  return (
    <SafeAreaView style={{flex: 1, backgroundColor: colors.backgroundDark}} edges={['top', 'right', 'left', 'bottom']}>
      <StatusBar barStyle={colors.backgroundDark === '#F5F7F7' ? 'dark-content' : 'light-content'} />
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
      <ToastNotification />
    </SafeAreaView>
  );
}
