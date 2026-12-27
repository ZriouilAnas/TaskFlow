import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { recupererUtilisateur, supprimerSession } from "../services/authStorage";
import { COULEURS } from "../styles/couleurs";

type ProfilScreenProps = {
  onDeconnexion?: () => void;
};

type Utilisateur = {
  id?: number;
  name?: string | null;
  email?: string | null;
};

export default function ProfilScreen({ onDeconnexion }: ProfilScreenProps) {
  const [utilisateur, setUtilisateur] = useState<Utilisateur | null>(null);
  const [deconnexionEnCours, setDeconnexionEnCours] = useState(false);

  useEffect(() => {
    let actif = true;

    const chargerUtilisateur = async () => {
      try {
        const user = await recupererUtilisateur();
        if (actif) {
          setUtilisateur(user);
        }
      } catch {
        // Ignorer l'échec de lecture locale
      }
    };

    chargerUtilisateur();

    return () => {
      actif = false;
    };
  }, []);

  const seDeconnecter = async () => {
    try {
      setDeconnexionEnCours(true);
      await supprimerSession();
      onDeconnexion?.();
    } catch {
      Alert.alert("Erreur", "Impossible de se déconnecter.");
    } finally {
      setDeconnexionEnCours(false);
    }
  };

  return (
    <SafeAreaView style={styles.ecran}>
      <View style={styles.contenu}>
        <Text style={styles.titre}>Profil</Text>
        <Text style={styles.nom}>{utilisateur?.name || "Votre nom"}</Text>
        <Text style={styles.info}>
          {utilisateur?.email || "email@exemple.com"}
        </Text>
        <Text style={styles.info}>Membre depuis 2026</Text>

        <Pressable
          style={[
            styles.boutonDeconnexion,
            deconnexionEnCours && styles.boutonDesactive,
          ]}
          onPress={seDeconnecter}
          disabled={deconnexionEnCours}
        >
          {deconnexionEnCours ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.texteBoutonDeconnexion}>Se déconnecter</Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ecran: {
    flex: 1,
    backgroundColor: COULEURS.fond,
  },
  contenu: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  titre: {
    fontSize: 28,
    fontWeight: "bold",
    color: COULEURS.primaire,
    marginBottom: 16,
  },
  nom: {
    fontSize: 22,
    fontWeight: "600",
    color: COULEURS.texte,
    marginBottom: 8,
  },
  info: {
    fontSize: 16,
    color: COULEURS.muted,
    marginTop: 4,
  },
  boutonDeconnexion: {
    marginTop: 32,
    backgroundColor: "#D32F2F",
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 12,
    minWidth: 200,
    alignItems: "center",
  },
  boutonDesactive: {
    opacity: 0.7,
  },
  texteBoutonDeconnexion: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
