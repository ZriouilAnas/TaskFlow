import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import AccueilStack from './AccueilStack';
import ProfilScreen from '../screens/ProfilScreen';

export type AppTabParamList = {
  Tâches: undefined;
  Profil: undefined;
};

const Tab = createBottomTabNavigator<AppTabParamList>();

export default function AppNavigator() {
  return (
    <Tab.Navigator>
      <Tab.Screen
        name="Tâches"
        component={AccueilStack}
        options={{ headerShown: false }}
      />
      <Tab.Screen
        name="Profil"
        component={ProfilScreen}
      />
    </Tab.Navigator>
  );
}
