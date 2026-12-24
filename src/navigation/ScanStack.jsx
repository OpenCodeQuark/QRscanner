import React from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import ModernScannerScreen from '../screens/ModernScannerScreen';
import ScanResultScreen from '../screens/ScanResultScreen';

const Stack = createStackNavigator();

export default function ScanStack() {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="Scanner" component={ModernScannerScreen} />
      <Stack.Screen name="ScanResult" component={ScanResultScreen} />
    </Stack.Navigator>
  );
}
