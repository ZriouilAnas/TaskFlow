import { createNativeStackNavigator } from "@react-navigation/native-stack";

import ModifierScreen from "@/screens/ModiferScreen";
import AccueilScreen from "../screens/AccueilScreen";
import AjouterScreen from "../screens/AjouterScreen";
import DetailScreen from "../screens/DetailScreen";

export type AccueilStackParamList = {
  Accueil: undefined;
  Ajouter: undefined;
  Detail: {
    id: string;
    titre?: string;
    categorie?: string;
    categorie_id?: number;
    description?: string;
    terminee?: boolean;
    priorite?: string;
    lieu?: string | null;
    address?: string | null;
    latitude?: number | string | null;
    longitude?: number | string | null;
    date_echeance?: string | null;
    photo?: string | null;
  };
  Modifier: {
    tache: {
      id: string;
      titre: string;
      description: string;
      categorie: string;
      categorie_id?: number;
      terminee: boolean;
      priorite: string;
      lieu?: string | null;
      address?: string | null;
      latitude?: number | string | null;
      longitude?: number | string | null;
      date_echeance?: string | null;
      photo?: string | null;
    };
  };
};

const Stack = createNativeStackNavigator<AccueilStackParamList>();

export default function AccueilStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Accueil"
        component={AccueilScreen}
        options={{ title: "Tâches" }}
      />
      <Stack.Screen
        name="Ajouter"
        component={AjouterScreen}
        options={{ title: "Ajouter une tâche" }}
      />
      <Stack.Screen
        name="Detail"
        component={DetailScreen}
        options={{ title: "Détail" }}
      />
      <Stack.Screen
        name="Modifier"
        component={ModifierScreen}
        options={{ title: "Modifier la tâche" }}
      />
    </Stack.Navigator>
  );
}
