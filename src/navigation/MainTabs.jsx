import React, {useContext} from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {ThemeContext} from '../theme/ThemeContext';
import {
  responsiveHeight as hp,
  responsiveWidth as wp,
  responsiveFontSize as rf,
} from 'react-native-responsive-dimensions';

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
          height: hp(6),
          paddingBottom: hp(1.5),
        },

        tabBarItemStyle: {
          paddingVertical: hp(0.5),
        },
        tabBarShowLabel: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,

        tabBarLabelStyle: {
          fontSize: rf(1.2),
          fontWeight: '700',
        },

        tabBarIcon: ({color, focused}) => {
          let icon;

          if (route.name === 'Scan') icon = 'qr-code-scanner';
          if (route.name === 'History') icon = 'history';
          if (route.name === 'Settings') icon = 'settings';

          return <MaterialIcons name={icon} size={hp(2.8)} color={color} />;
        },
      })}>
      <Tab.Screen name="Scan" component={ScanStack} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}
