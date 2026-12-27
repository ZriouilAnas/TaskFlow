import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { inscription } from "../services/api";
import { enregistrerSession } from "../services/authStorage";
import { COULEURS } from "../styles/couleurs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function InscriptionScreen({ navigation, onAuthSuccess }) {
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState(null);
  const [chargement, setChargement] = useState(false);

  const soumettre = async () => {
    const nomPropre = nom.trim();
    const emailPropre = email.trim();

    if (!nomPropre) {
      setErreur("Le nom est requis.");
      return;
    }
    if (!EMAIL_RE.test(emailPropre)) {
      setErreur("Veuillez saisir une adresse email valide.");
      return;
    }
    if (motDePasse.length < 8 || motDePasse.length > 72) {
      setErreur("Le mot de passe doit contenir entre 8 et 72 caractères.");
      return;
    }

    try {
      setErreur(null);
      setChargement(true);

      const data = await inscription({
        name: nomPropre,
        email: emailPropre,
        password: motDePasse,
      });

      await enregistrerSession(data.token, data.user);

      if (typeof onAuthSuccess === "function") {
        onAuthSuccess(data);
        return;
      }

      Alert.alert("Succès", "Votre compte a été créé avec succès !");
      if (navigation?.navigate) {
        navigation.navigate("Connexion");
      }
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Impossible de créer le compte. Vérifiez votre connexion.";
      setErreur(message);
    } finally {
      setChargement(false);
    }
  };

  return (
    <SafeAreaView style={styles.ecran}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.contenu}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.entete}>
            <Text style={styles.titre}>Inscription</Text>
            <Text style={styles.sousTitre}>
              Créez votre compte TaskFlow
            </Text>
          </View>

          <Text style={styles.label}>Nom</Text>
          <TextInput
            style={styles.champ}
            placeholder="Votre nom"
            value={nom}
            onChangeText={setNom}
            autoCapitalize="words"
            editable={!chargement}
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.champ}
            placeholder="email@exemple.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!chargement}
          />

          <Text style={styles.label}>Mot de passe</Text>
          <TextInput
            style={styles.champ}
            placeholder="8 caractères minimum"
            value={motDePasse}
            onChangeText={setMotDePasse}
            secureTextEntry
            autoCapitalize="none"
            editable={!chargement}
          />

          {erreur ? <Text style={styles.erreur}>{erreur}</Text> : null}

          <Pressable
            style={[styles.bouton, chargement && styles.boutonDesactive]}
            onPress={soumettre}
            disabled={chargement}
          >
            {chargement ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.texteBouton}>Créer un compte</Text>
            )}
          </Pressable>

          {navigation?.navigate && (
            <Pressable
              style={styles.lien}
              onPress={() => navigation.navigate("Connexion")}
              disabled={chargement}
            >
              <Text style={styles.texteLien}>
                Déjà un compte ?{" "}
                <Text style={styles.texteLienGras}>Se connecter</Text>
              </Text>
            </Pressable>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  ecran: {
    flex: 1,
    backgroundColor: COULEURS.fond,
  },
  contenu: {
    flexGrow: 1,
    padding: 24,
    justifyContent: "center",
  },
  entete: {
    marginBottom: 28,
  },
  titre: {
    fontSize: 28,
    fontWeight: "bold",
    color: COULEURS.primaire,
    marginBottom: 6,
  },
  sousTitre: {
    fontSize: 15,
    color: COULEURS.muted,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: COULEURS.texte,
    marginBottom: 6,
    marginLeft: 4,
  },
  champ: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    marginBottom: 16,
    color: COULEURS.texte,
  },
  erreur: {
    color: "#D32F2F",
    fontSize: 14,
    marginBottom: 12,
    textAlign: "center",
  },
  bouton: {
    backgroundColor: COULEURS.primaire,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  boutonDesactive: {
    opacity: 0.7,
  },
  texteBouton: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  lien: {
    marginTop: 20,
    alignItems: "center",
    paddingVertical: 8,
  },
  texteLien: {
    fontSize: 14,
    color: COULEURS.muted,
  },
  texteLienGras: {
    color: COULEURS.primaire,
    fontWeight: "700",
  },
});
