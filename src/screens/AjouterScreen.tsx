import { useNavigation } from "@react-navigation/native";
import * as Location from "expo-location";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { creerTache, getCategories } from "../services/api";
import { planifierRappel } from "../services/notifications";
import { demanderPermissionPosition } from "../services/permissions";
import { COULEURS } from "../styles/couleurs";

interface Coordonnees {
  latitude: number;
  longitude: number;
}

const parserEcheance = (valeur: string): Date | null => {
  const propre = valeur.trim();
  if (!propre) {
    return null;
  }

  // Format français : JJ/MM/AAAA HH:MM
  const matchFr = propre.match(
    /^(\d{2})\/(\d{2})\/(\d{4})[ T](\d{2}):(\d{2})$/,
  );
  if (matchFr) {
    const [, jour, mois, annee, heure, minute] = matchFr;
    const date = new Date(
      Number(annee),
      Number(mois) - 1,
      Number(jour),
      Number(heure),
      Number(minute),
      0,
      0,
    );
    return Number.isNaN(date.getTime()) ? null : date;
  }

  // Format ISO / AAAA-MM-JJ HH:MM
  const matchIsoLocal = propre.match(
    /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})$/,
  );
  if (matchIsoLocal) {
    const [, annee, mois, jour, heure, minute] = matchIsoLocal;
    const date = new Date(
      Number(annee),
      Number(mois) - 1,
      Number(jour),
      Number(heure),
      Number(minute),
      0,
      0,
    );
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const dateDirecte = new Date(propre);
  return Number.isNaN(dateDirecte.getTime()) ? null : dateDirecte;
};

const formaterAdresse = (
  adresse: Location.LocationGeocodedAddress | undefined,
  coords: Coordonnees,
): string => {
  if (!adresse) {
    return `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`;
  }

  if (adresse.formattedAddress) {
    return adresse.formattedAddress;
  }

  const rue = [adresse.streetNumber, adresse.street].filter(Boolean).join(" ");
  const morceaux = [
    rue,
    adresse.postalCode,
    adresse.city,
    adresse.country,
  ].filter(Boolean);

  if (morceaux.length > 0) {
    return morceaux.join(", ");
  }

  return (
    adresse.name ||
    `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`
  );
};

export default function AjouterScreen() {
  const navigation = useNavigation();

  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [categorie, setCategorie] = useState<any | null>(null);

  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");

  const [terminee, setTerminee] = useState(false);
  const [priorite, setPriorite] = useState("");
  const [echeance, setEcheance] = useState("");
  const [lieu, setLieu] = useState("");
  const [position, setPosition] = useState<Coordonnees | null>(null);
  const [chargementLieu, setChargementLieu] = useState(false);

  const handleOpenCategories = async () => {
    setVisible(true);

    try {
      setLoading(true);

      const data = await getCategories();
      setCategories(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const recupererLieuActuel = async () => {
    try {
      setChargementLieu(true);
      const accorde = await demanderPermissionPosition();
      if (!accorde) {
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const coords = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      };
      setPosition(coords);

      const adresses = await Location.reverseGeocodeAsync(coords);
      setLieu(formaterAdresse(adresses[0], coords));
    } catch (error) {
      console.log("Erreur récupération lieu:", error);
      Alert.alert("Erreur", "Impossible de récupérer votre position actuelle.");
    } finally {
      setChargementLieu(false);
    }
  };

  const ajouterTache = async () => {
    const echeanceSaisie = echeance.trim();
    const dateEcheance = echeanceSaisie ? parserEcheance(echeanceSaisie) : null;

    if (echeanceSaisie && !dateEcheance) {
      Alert.alert(
        "Erreur",
        "Format d'échéance invalide (ex : 10/12/2026 18:00 ou 2026-12-10 18:00).",
      );
      return;
    }

    try {
      const dateEcheanceIso = dateEcheance
        ? dateEcheance.toISOString()
        : undefined;

      const reponse = await creerTache({
        titre: titre,
        description: description,
        categorie_id: categorie?.id,
        terminee: terminee,
        priorite: priorite,
        lieu: lieu,
        ...(dateEcheanceIso ? { date_echeance: dateEcheanceIso } : {}),
        ...(position
          ? { latitude: position.latitude, longitude: position.longitude }
          : {}),
      });

      if (dateEcheanceIso) {
        const tacheCreee = reponse?.tache ?? reponse;
        const tacheId = tacheCreee?.id ?? reponse?.insertId;
        try {
          await planifierRappel({
            id: tacheId,
            titre,
            date_echeance: dateEcheanceIso,
          });
        } catch (notifError) {
          console.log("Erreur planification rappel:", notifError);
        }
      }

      Alert.alert("Succès", "La tâche a été ajoutée avec succès !");
      navigation.goBack();
    } catch (error) {
      console.log(error);
      Alert.alert("Erreur", "Impossible d'ajouter la tâche.");
    }
  };

  return (
    <SafeAreaView style={styles.ecran}>
      <ScrollView contentContainerStyle={styles.contenu}>
        <Text style={styles.titre}>Ajouter une tâche</Text>

        <TextInput
          style={styles.champ}
          placeholder="Titre"
          value={titre}
          onChangeText={setTitre}
        />

        <TextInput
          style={styles.champ}
          placeholder="Description"
          value={description}
          onChangeText={setDescription}
        />

        <View style={{ padding: 20 }}>
          <Pressable style={styles.dropdown} onPress={handleOpenCategories}>
            <Text>{categorie?.nom || "Select category"}</Text>
            <Text>▼</Text>
          </Pressable>

          <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={() => setVisible(false)}
          >
            <Pressable style={styles.overlay} onPress={() => setVisible(false)}>
              <View style={styles.modal}>
                <FlatList
                  data={categories}
                  keyExtractor={(item) => item.id.toString()}
                  renderItem={({ item }) => (
                    <Pressable
                      style={styles.option}
                      onPress={() => {
                        setCategorie(item);
                        setVisible(false);
                      }}
                    >
                      <Text>{item.nom}</Text>
                    </Pressable>
                  )}
                />
              </View>
            </Pressable>
          </Modal>
        </View>

        <View style={styles.ligneSwitch}>
          <Text>{terminee ? "Terminé" : "Non terminé"}</Text>

          <Switch
            value={terminee}
            onValueChange={setTerminee}
            trackColor={{ false: "#ccc", true: "#4CAF50" }}
            thumbColor="#fff"
          />
        </View>

        <TextInput
          style={styles.champ}
          placeholder="Priorité"
          value={priorite}
          onChangeText={setPriorite}
        />

        <TextInput
          style={styles.champ}
          placeholder="Échéance (JJ/MM/AAAA HH:MM ou AAAA-MM-JJ HH:MM)"
          value={echeance}
          onChangeText={setEcheance}
        />

        <View style={styles.blocLieu}>
          <TextInput
            style={[styles.champ, styles.champLieu]}
            placeholder="Lieu"
            value={lieu}
            onChangeText={setLieu}
          />
          <Pressable
            style={[
              styles.boutonLieu,
              chargementLieu && styles.boutonDesactive,
            ]}
            onPress={recupererLieuActuel}
            disabled={chargementLieu}
          >
            {chargementLieu ? (
              <ActivityIndicator size="small" color={COULEURS.primaire} />
            ) : (
              <Text style={styles.texteBoutonLieu}>📍 Lieu actuel</Text>
            )}
          </Pressable>
        </View>

        {position && (
          <Text style={styles.coordonnees}>
            Position : {position.latitude.toFixed(5)},{" "}
            {position.longitude.toFixed(5)}
          </Text>
        )}

        <Pressable style={styles.bouton} onPress={ajouterTache}>
          <Text style={styles.texteBouton}>Enregistrer</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ecran: {
    flex: 1,
    backgroundColor: COULEURS.fond,
  },
  contenu: {
    flexGrow: 1,
    padding: 24,
  },
  titre: {
    fontSize: 28,
    fontWeight: "bold",
    color: COULEURS.primaire,
    marginBottom: 24,
  },
  champ: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    marginBottom: 16,
    color: COULEURS.texte,
  },
  ligneSwitch: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  blocLieu: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  champLieu: {
    flex: 1,
    marginBottom: 0,
  },
  boutonLieu: {
    backgroundColor: COULEURS.accent,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minWidth: 120,
  },
  boutonDesactive: {
    opacity: 0.7,
  },
  texteBoutonLieu: {
    color: COULEURS.primaire,
    fontSize: 14,
    fontWeight: "600",
  },
  coordonnees: {
    fontSize: 12,
    color: COULEURS.muted,
    marginBottom: 16,
    marginLeft: 4,
  },
  bouton: {
    backgroundColor: COULEURS.primaire,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  texteBouton: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  dropdown: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 15,
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    padding: 25,
  },
  modal: {
    backgroundColor: "white",
    borderRadius: 10,
    maxHeight: 300,
  },
  option: {
    padding: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: "#ddd",
  },
});
