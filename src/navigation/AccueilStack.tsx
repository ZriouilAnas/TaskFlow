import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import AccueilScreen from '../screens/AccueilScreen';
import AjouterScreen from '../screens/AjouterScreen';
import DetailScreen from '../screens/DetailScreen';

export type AccueilStackParamList = {
  Accueil: undefined;
  Ajouter: undefined;
  Detail: {
    id: string;
    titre: string;
    categorie: string;
    terminee: boolean;
  };
};

const Stack = createNativeStackNavigator<AccueilStackParamList>();

export default function AccueilStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Accueil"
        component={AccueilScreen}
        options={{ title: 'Tâches' }}
      />
      <Stack.Screen
        name="Ajouter"
        component={AjouterScreen}
        options={{ title: 'Ajouter une tâche' }}
      />
      <Stack.Screen
        name="Detail"
        component={DetailScreen}
        options={{ title: 'Détail' }}
      />
    </Stack.Navigator>
  );
}
