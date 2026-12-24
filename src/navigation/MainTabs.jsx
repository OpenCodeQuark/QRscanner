import React, {useContext} from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {ThemeContext} from '../theme/ThemeContext';

import ScanStack from './ScanStack';
import HistoryScreen from '../screens/HistoryScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();

export default function MainTabs() {
  const {colors} = useContext(ThemeContext);

  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        headerShown: false,

        tabBarStyle: {
          backgroundColor: colors.cardDark,
          borderTopColor: colors.divider,
          borderTopWidth: 1,
          minHeight: 62,
          elevation: 0,
        },

        tabBarItemStyle: {
          paddingVertical: 5,
        },
        tabBarShowLabel: true,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,

        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },

        tabBarIcon: ({color}) => {
          let icon;

          if (route.name === 'Scan') icon = 'qr-code-scanner';
          if (route.name === 'History') icon = 'history';
          if (route.name === 'Settings') icon = 'settings';

          return <MaterialIcons name={icon} size={24} color={color} />;
        },
      })}>
      <Tab.Screen name="Scan" component={ScanStack} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}
