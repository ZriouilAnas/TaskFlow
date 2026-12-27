import { useNavigation } from "@react-navigation/native";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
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
import { creerTache, envoyerPhotoTache, getCategories } from "../services/api";
import { planifierRappel } from "../services/notifications";
import {
  demanderPermissionCamera,
  demanderPermissionGalerie,
  demanderPermissionPosition,
} from "../services/permissions";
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
  const [chargementCategories, setChargementCategories] = useState(false);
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
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [chargementPhoto, setChargementPhoto] = useState(false);
  const [enregistrement, setEnregistrement] = useState(false);

  const ouvrirCategories = async () => {
    setVisible(true);

    try {
      setChargementCategories(true);
      const data = await getCategories();
      setCategories(data);
    } catch (error) {
      console.error(error);
    } finally {
      setChargementCategories(false);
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
    } catch {
      Alert.alert("Erreur", "Impossible de récupérer votre position actuelle.");
    } finally {
      setChargementLieu(false);
    }
  };

  const selectionnerPhoto = async (source: "camera" | "galerie") => {
    try {
      const accorde =
        source === "camera"
          ? await demanderPermissionCamera()
          : await demanderPermissionGalerie();
      if (!accorde) {
        return;
      }

      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.7,
      };

      const resultat =
        source === "camera"
          ? await ImagePicker.launchCameraAsync(options)
          : await ImagePicker.launchImageLibraryAsync(options);

      if (resultat.canceled || !resultat.assets?.[0]?.uri) {
        return;
      }

      setChargementPhoto(true);
      const contexte = ImageManipulator.manipulate(
        resultat.assets[0].uri,
      ).resize({ width: 1280 });
      const imageRef = await contexte.renderAsync();
      const imageCompressee = await imageRef.saveAsync({
        compress: 0.7,
        format: SaveFormat.JPEG,
      });

      setPhotoUri(imageCompressee.uri);
    } catch {
      Alert.alert("Erreur", "Impossible de sélectionner ou compresser la photo.");
    } finally {
      setChargementPhoto(false);
    }
  };

  const ouvrirChoixPhoto = () => {
    Alert.alert("Ajouter une photo", "Choisissez une source", [
      {
        text: "📷 Prendre une photo",
        onPress: () => selectionnerPhoto("camera"),
      },
      {
        text: "🖼️ Choisir une photo",
        onPress: () => selectionnerPhoto("galerie"),
      },
      { text: "Annuler", style: "cancel" },
    ]);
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
      setEnregistrement(true);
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

      const tacheCreee = reponse?.tache ?? reponse;
      const tacheId = tacheCreee?.id ?? reponse?.insertId;

      if (dateEcheanceIso) {
        try {
          await planifierRappel({
            id: tacheId,
            titre,
            date_echeance: dateEcheanceIso,
          });
        } catch {
          // La tâche est créée même si la planification du rappel échoue
        }
      }

      if (photoUri && tacheId) {
        try {
          await envoyerPhotoTache(tacheId, photoUri);
        } catch {
          Alert.alert(
            "Attention",
            "La tâche a été créée, mais l'envoi de la photo a échoué.",
          );
          navigation.goBack();
          return;
        }
      }

      Alert.alert("Succès", "La tâche a été ajoutée avec succès !");
      navigation.goBack();
    } catch {
      Alert.alert("Erreur", "Impossible d'ajouter la tâche.");
    } finally {
      setEnregistrement(false);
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
          <Pressable style={styles.dropdown} onPress={ouvrirCategories}>
            <Text>{categorie?.nom || "Choisir une catégorie"}</Text>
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
                {chargementCategories ? (
                  <ActivityIndicator
                    style={{ padding: 20 }}
                    size="small"
                    color={COULEURS.primaire}
                  />
                ) : (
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
                )}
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
              <Text style={styles.texteBoutonLieu}>📍 Lieu</Text>
            )}
          </Pressable>
          <Pressable
            style={[
              styles.boutonPhoto,
              chargementPhoto && styles.boutonDesactive,
            ]}
            onPress={ouvrirChoixPhoto}
            disabled={chargementPhoto}
          >
            {chargementPhoto ? (
              <ActivityIndicator size="small" color={COULEURS.primaire} />
            ) : (
              <Text style={styles.texteBoutonLieu}>
                {photoUri ? "✓ Photo" : "📷 Photo"}
              </Text>
            )}
          </Pressable>
        </View>

        {position && (
          <Text style={styles.coordonnees}>
            Position : {position.latitude.toFixed(5)},{" "}
            {position.longitude.toFixed(5)}
          </Text>
        )}

        {photoUri && (
          <View style={styles.blocApercuPhoto}>
            <Image source={{ uri: photoUri }} style={styles.apercuPhoto} />
            <Pressable
              style={styles.boutonRetirerPhoto}
              onPress={() => setPhotoUri(null)}
            >
              <Text style={styles.texteRetirerPhoto}>Retirer la photo</Text>
            </Pressable>
          </View>
        )}

        <Pressable
          style={[styles.bouton, enregistrement && styles.boutonDesactive]}
          onPress={ajouterTache}
          disabled={enregistrement || chargementPhoto}
        >
          {enregistrement ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.texteBouton}>Enregistrer</Text>
          )}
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
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minWidth: 78,
  },
  boutonPhoto: {
    backgroundColor: COULEURS.accent,
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minWidth: 86,
  },
  blocApercuPhoto: {
    marginBottom: 16,
    gap: 8,
  },
  apercuPhoto: {
    width: "100%",
    height: 180,
    borderRadius: 12,
    backgroundColor: "#fff",
  },
  boutonRetirerPhoto: {
    alignSelf: "flex-end",
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  texteRetirerPhoto: {
    color: "#D32F2F",
    fontSize: 13,
    fontWeight: "600",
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
