import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import type { NavigatorScreenParams } from "@react-navigation/native";

import usePushNotifications from "../hooks/usePushNotifications";
import ProfilScreen from "../screens/ProfilScreen";
import AccueilStack, { type AccueilStackParamList } from "./AccueilStack";

export type AppTabParamList = {
  Tâches: NavigatorScreenParams<AccueilStackParamList>;
  Profil: undefined;
};

type AppNavigatorProps = {
  onDeconnexion?: () => void;
};

const Tab = createBottomTabNavigator<AppTabParamList>();

export default function AppNavigator({ onDeconnexion }: AppNavigatorProps) {
  //useOuvertureNotification();
  usePushNotifications();
  return (
    <Tab.Navigator>
      <Tab.Screen
        name="Tâches"
        component={AccueilStack}
        options={{ headerShown: false }}
      />
      <Tab.Screen name="Profil">
        {() => <ProfilScreen onDeconnexion={onDeconnexion} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}
