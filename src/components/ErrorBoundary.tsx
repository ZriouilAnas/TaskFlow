import { Component, type ErrorInfo, type ReactNode } from "react";
import { Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { COULEURS } from "../styles/couleurs";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  aErreur: boolean;
  messageErreur: string | null;
}

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    aErreur: false,
    messageErreur: null,
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      aErreur: true,
      messageErreur: error.message || "Erreur inconnue",
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary a intercepté une erreur :", error, errorInfo);
  }

  reessayer = () => {
    this.setState({
      aErreur: false,
      messageErreur: null,
    });
  };

  render() {
    if (this.state.aErreur) {
      return (
        <SafeAreaView style={styles.ecran}>
          <View style={styles.contenu}>
            <Text style={styles.titre}>
              Une erreur inattendue est survenue
            </Text>
            <Text style={styles.message}>
              L'application a rencontré un problème. Vous pouvez réessayer pour
              revenir à la navigation.
            </Text>
            {__DEV__ && this.state.messageErreur ? (
              <Text style={styles.detail}>{this.state.messageErreur}</Text>
            ) : null}
            <Pressable style={styles.bouton} onPress={this.reessayer}>
              <Text style={styles.texteBouton}>Réessayer</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  ecran: {
    flex: 1,
    backgroundColor: COULEURS.fond,
  },
  contenu: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    gap: 14,
  },
  titre: {
    fontSize: 22,
    fontWeight: "bold",
    color: COULEURS.primaire,
    textAlign: "center",
  },
  message: {
    fontSize: 15,
    color: COULEURS.texte,
    textAlign: "center",
    lineHeight: 22,
  },
  detail: {
    fontSize: 13,
    color: "#D32F2F",
    textAlign: "center",
  },
  bouton: {
    marginTop: 8,
    backgroundColor: COULEURS.primaire,
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 12,
    alignItems: "center",
  },
  texteBouton: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
