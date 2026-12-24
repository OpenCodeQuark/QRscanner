/**
 * App-entry smoke test with native-only dependencies mocked at their boundaries.
 * Actual navigation and camera behavior is exercised in Android CI/device tests.
 */
import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

jest.mock('react-native-gesture-handler', () => ({}));
jest.mock('@react-navigation/native', () => ({
  DefaultTheme: {colors: {}},
  DarkTheme: {colors: {}},
  NavigationContainer: ({children}: {children: React.ReactNode}) => children,
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({children}: {children: React.ReactNode}) => children,
  SafeAreaView: ({children}: {children: React.ReactNode}) => children,
}));
jest.mock('../src/theme/ThemeContext', () => ({
  ThemeContext: jest.requireActual('react').createContext({colors: {backgroundDark: '#F5F7F7'}}),
  ThemeProvider: ({children}: {children: React.ReactNode}) => children,
}));
jest.mock('../src/theme/CameraPermissionContext', () => ({
  CameraPermissionProvider: ({children}: {children: React.ReactNode}) => children,
}));
jest.mock('../src/navigation/RootNavigator', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('../src/components/ToastNotification', () => ({
  ToastNotification: () => null,
}));

test('mounts application entry without native side effects', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });
  expect(renderer).toBeDefined();
  await ReactTestRenderer.act(async () => {
    renderer?.unmount();
  });
});
