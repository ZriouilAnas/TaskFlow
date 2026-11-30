import React from 'react';
import { StatusBar } from 'expo-status-bar';
import AccueilScreen from './src/screens/AccueilScreen';
import { registerRootComponent } from 'expo';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import ProfilScreen from './src/screens/ProfilScreen';
import AppNavigator from '@/navigation/AppNavigator';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <NavigationContainer>
     <AppNavigator />
    </NavigationContainer>
  );
}

registerRootComponent(App);
