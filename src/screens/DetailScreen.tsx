import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { envoyerPhotoTache } from "../services/api";
import {
  demanderPermissionCamera,
  demanderPermissionGalerie,
  demanderPermissionPosition,
} from "../services/permissions";
import { COULEURS } from "../styles/couleurs";

type DetailScreenProps = {
  navigation: any;
  route: {
    params?: {
      id?: string;
      titre?: string;
      categorie?: string;
      description?: string;
      terminee?: boolean;
      priorite?: string;
      lieu?: string | null;
      latitude?: number | string | null;
      longitude?: number | string | null;
      photo?: string | null;
    };
  };
};

const calculerDistanceKm = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number => {
  const rayonTerreKm = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return rayonTerreKm * c;
};

const formaterDistance = (distanceKm: number): string => {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m`;
  }
  return `${distanceKm.toFixed(1)} km`;
};

const parserCoordonnee = (valeur?: number | string | null): number | null => {
  if (valeur === null || valeur === undefined || valeur === "") {
    return null;
  }
  const num = Number(valeur);
  return Number.isFinite(num) ? num : null;
};

export default function DetailScreen({ route, navigation }: DetailScreenProps) {
  const tache = route.params;
  const [adresse, setAdresse] = useState<string>(tache?.lieu?.trim() || "");
  const [distance, setDistance] = useState<string | null>(null);
  const [chargementDistance, setChargementDistance] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [chargementPhoto, setChargementPhoto] = useState(false);

useEffect(() => {
  console.log("DETAIL SCREEN MOUNTED");
  console.log("TASK ID:", route.params?.id);
}, []);

  useEffect(() => {
    let actif = true;

    const chargerLocalisationEtDistance = async () => {
      const latParam = parserCoordonnee(tache?.latitude);
      const lonParam = parserCoordonnee(tache?.longitude);
      const lieuParam = tache?.lieu?.trim() || "";

      if (actif) {
        setAdresse(lieuParam);
      }

      if (latParam === null && lonParam === null && !lieuParam) {
        if (actif) {
          setDistance(null);
        }
        return;
      }

      try {
        setChargementDistance(true);
        const accorde = await demanderPermissionPosition();
        if (!accorde) {
          if (actif) {
            setDistance("Permission refusée");
          }
          return;
        }

        let cibleLat = latParam;
        let cibleLon = lonParam;

        // If only a text address was saved, try geocoding it on device to compute distance.
        if ((cibleLat === null || cibleLon === null) && lieuParam) {
          const geocodes = await Location.geocodeAsync(lieuParam);
          if (geocodes.length > 0) {
            cibleLat = geocodes[0].latitude;
            cibleLon = geocodes[0].longitude;
          }
        }

        // If coordinates were saved without an address string, reverse-geocode for display.
        if (!lieuParam && cibleLat !== null && cibleLon !== null) {
          const adresses = await Location.reverseGeocodeAsync({
            latitude: cibleLat,
            longitude: cibleLon,
          });
          const premiere = adresses[0];
          if (premiere && actif) {
            const rue = [premiere.streetNumber, premiere.street]
              .filter(Boolean)
              .join(" ");
            const texteAdresse =
              premiere.formattedAddress ||
              [rue, premiere.postalCode, premiere.city, premiere.country]
                .filter(Boolean)
                .join(", ") ||
              premiere.name ||
              "";
            if (texteAdresse) {
              setAdresse(texteAdresse);
            }
          }
        }

        if (cibleLat === null || cibleLon === null) {
          if (actif) {
            setDistance("Indisponible");
          }
          return;
        }

        const positionActuelle = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        const km = calculerDistanceKm(
          positionActuelle.coords.latitude,
          positionActuelle.coords.longitude,
          cibleLat,
          cibleLon,
        );

        if (actif) {
          setDistance(formaterDistance(km));
        }
      } catch (error) {
        console.log("Erreur calcul distance:", error);
        if (actif) {
          setDistance("Indisponible");
        }
      } finally {
        if (actif) {
          setChargementDistance(false);
        }
      }
    };

    chargerLocalisationEtDistance();

    return () => {
      actif = false;
    };
  }, [tache?.latitude, tache?.longitude, tache?.lieu]);

  const compresserEtEnvoyerPhoto = async (uriSource: string) => {
    if (!tache?.id) {
      Alert.alert("Erreur", "Identifiant de tâche manquant.");
      return;
    }

    const contexte = ImageManipulator.manipulate(uriSource).resize({
      width: 1280,
    });
    const imageRef = await contexte.renderAsync();
    const imageCompressee = await imageRef.saveAsync({
      compress: 0.7,
      format: SaveFormat.JPEG,
    });

    setPhotoUri(imageCompressee.uri);
    await envoyerPhotoTache(tache.id, imageCompressee.uri);
    Alert.alert("Succès", "La photo a été envoyée avec succès !");
  };

  const gererSelectionPhoto = async (source: "camera" | "galerie") => {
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
      await compresserEtEnvoyerPhoto(resultat.assets[0].uri);
    } catch (error) {
      console.log("Erreur envoi photo:", error);
      Alert.alert("Erreur", "Impossible de compresser ou d'envoyer la photo.");
    } finally {
      setChargementPhoto(false);
    }
  };

  const onModifier = () => {
    navigation.navigate("Modifier", {
      tache: tache,
    });
  };

  return (
    <SafeAreaView style={styles.ecran}>
      <ScrollView contentContainerStyle={styles.contenu}>
        <Text style={styles.titre}>Détail de la tâche</Text>

        <View style={styles.carte}>
          <Text style={styles.label}>Titre</Text>
          <Text style={styles.valeur}>
            {tache?.titre ?? "Aucune tâche sélectionnée"}
          </Text>

          <Text style={styles.label}>Catégorie</Text>
          <Text style={styles.valeur}>{tache?.categorie ?? "-"}</Text>

          <Text style={styles.label}>Description</Text>
          <Text style={styles.valeur}>{tache?.description ?? "-"}</Text>

          <Text style={styles.label}>Statut</Text>
          <Text style={styles.valeur}>
            {tache?.terminee ? "Terminée" : "À faire"}
          </Text>

          <Text style={styles.label}>Priorité</Text>
          <Text style={styles.valeur}>{tache?.priorite ?? "-"}</Text>

          <Text style={styles.label}>Adresse</Text>
          <Text style={styles.valeur}>{adresse || "-"}</Text>

          <Text style={styles.label}>Distance</Text>
          {chargementDistance ? (
            <View style={styles.ligneDistance}>
              <ActivityIndicator size="small" color={COULEURS.primaire} />
              <Text style={styles.texteChargement}>Calcul en cours...</Text>
            </View>
          ) : (
            <Text style={styles.valeur}>{distance ?? "-"}</Text>
          )}
          <Image
            source={{
              uri:
                "http://10.209.221.119:3000" + tache?.photo ||
                "https://via.placeholder.com/150?text=Pas+de+photo",
            }}
            style={styles.apercuPhoto}
          />

          {photoUri && (
            <View style={styles.blocApercuPhoto}>
              <Text style={styles.label}>Photo</Text>
              <Image source={{ uri: photoUri }} style={styles.apercuPhoto} />
            </View>
          )}
        </View>

        <View style={styles.ligneBoutonsPhoto}>
          <Pressable
            style={[
              styles.boutonPhoto,
              chargementPhoto && styles.boutonDesactive,
            ]}
            onPress={() => gererSelectionPhoto("camera")}
            disabled={chargementPhoto}
          >
            <Text style={styles.texteBoutonPhoto}>📷 Prendre une photo</Text>
          </Pressable>

          <Pressable
            style={[
              styles.boutonPhoto,
              chargementPhoto && styles.boutonDesactive,
            ]}
            onPress={() => gererSelectionPhoto("galerie")}
            disabled={chargementPhoto}
          >
            <Text style={styles.texteBoutonPhoto}>🖼️ Choisir une photo</Text>
          </Pressable>
        </View>

        {chargementPhoto && (
          <View style={styles.ligneChargementPhoto}>
            <ActivityIndicator size="small" color={COULEURS.primaire} />
            <Text style={styles.texteChargement}>
              Compression et envoi de la photo...
            </Text>
          </View>
        )}

        <Pressable style={styles.bouton} onPress={onModifier}>
          <Text style={styles.texteBouton}>Modifier</Text>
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
  carte: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    gap: 8,
  },
  label: {
    fontSize: 14,
    color: COULEURS.muted,
    marginTop: 12,
  },
  valeur: {
    fontSize: 18,
    color: COULEURS.texte,
    fontWeight: "600",
  },
  ligneDistance: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  texteChargement: {
    fontSize: 15,
    color: COULEURS.muted,
  },
  blocApercuPhoto: {
    marginTop: 8,
    gap: 8,
  },
  apercuPhoto: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    backgroundColor: COULEURS.fond,
  },
  ligneBoutonsPhoto: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
  },
  boutonPhoto: {
    flex: 1,
    backgroundColor: COULEURS.accent,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  boutonDesactive: {
    opacity: 0.6,
  },
  texteBoutonPhoto: {
    color: COULEURS.primaire,
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
  ligneChargementPhoto: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 12,
  },
  bouton: {
    marginTop: 24,
    backgroundColor: COULEURS.primaire,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  texteBouton: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
