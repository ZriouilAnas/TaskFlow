import { createNativeStackNavigator } from "@react-navigation/native-stack";

import ConnexionScreen from "../screens/ConnexionScreen";
import InscriptionScreen from "../screens/InscriptionScreen";

const Stack = createNativeStackNavigator();

export default function AuthNavigator({ onAuthSuccess }) {
  return (
    <Stack.Navigator
      initialRouteName="Connexion"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Connexion">
        {(props) => (
          <ConnexionScreen {...props} onAuthSuccess={onAuthSuccess} />
        )}
      </Stack.Screen>
      <Stack.Screen name="Inscription">
        {(props) => (
          <InscriptionScreen {...props} onAuthSuccess={onAuthSuccess} />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
