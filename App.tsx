import { NavigationContainer } from "@react-navigation/native";
import { registerRootComponent } from "expo";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import ErrorBoundary from "@/components/ErrorBoundary";
import AppNavigator from "@/navigation/AppNavigator";
import AuthNavigator from "@/navigation/AuthNavigator";
import { navigationRef } from "@/navigation/navigationService";
import { recupererToken } from "@/services/authStorage";
import { COULEURS } from "@/styles/couleurs";

export default function App() {
  const [chargement, setChargement] = useState(true);
  const [estConnecte, setEstConnecte] = useState(false);

  useEffect(() => {
    let actif = true;

    const verifierSession = async () => {
      try {
        const token = await recupererToken();
        if (actif) {
          setEstConnecte(Boolean(token));
        }
      } catch {
        if (actif) {
          setEstConnecte(false);
        }
      } finally {
        if (actif) {
          setChargement(false);
        }
      }
    };

    verifierSession();

    return () => {
      actif = false;
    };
  }, []);

  if (chargement) {
    return (
      <View style={styles.chargement}>
        <ActivityIndicator size="large" color={COULEURS.primaire} />
      </View>
    );
  }

  return (
    <ErrorBoundary>
      <NavigationContainer ref={navigationRef}>
        {estConnecte ? (
          <AppNavigator onDeconnexion={() => setEstConnecte(false)} />
        ) : (
          <AuthNavigator onAuthSuccess={() => setEstConnecte(true)} />
        )}
      </NavigationContainer>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  chargement: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COULEURS.fond,
  },
});

registerRootComponent(App);
