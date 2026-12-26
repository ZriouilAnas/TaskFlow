
import { NavigationContainer } from "@react-navigation/native";
import { registerRootComponent } from "expo";

import AppNavigator from "@/navigation/AppNavigator";
import { navigationRef } from "@/navigation/navigationService";

export default function App() {
  return (
    <NavigationContainer ref={navigationRef}>
      <AppNavigator />
    </NavigationContainer>
  );
}

registerRootComponent(App);
