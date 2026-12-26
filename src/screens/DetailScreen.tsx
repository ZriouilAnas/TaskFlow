import * as Location from "expo-location";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { modifierTache } from "../services/api";
import { demanderPermissionPosition } from "../services/permissions";
import { COULEURS } from "../styles/couleurs";

type DetailScreenProps = {
  navigation: any;
  route: {
    params?: {
      id?: string;
      titre?: string;
      categorie?: string;
      categorie_id?: number;
      description?: string;
      terminee?: boolean;
      priorite?: string;
      lieu?: string | null;
      address?: string | null;
      latitude?: number | string | null;
      longitude?: number | string | null;
      photo?: string | null;
    };
  };
};

interface Coordonnees {
  latitude: number;
  longitude: number;
}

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

const formaterAdresse = (
  adresse: Location.LocationGeocodedAddress | undefined,
  coords: Coordonnees,
): string => {
  if (!adresse) {
    return `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`;
  }

  if (adresse.formattedAddress) {
    return adresse.formattedAddress;
  }

  const rue = [adresse.streetNumber, adresse.street].filter(Boolean).join(" ");
  const ville = [adresse.postalCode, adresse.city].filter(Boolean).join(" ");
  const morceaux = [rue, ville].filter(Boolean);

  if (morceaux.length > 0) {
    return morceaux.join(", ");
  }

  return (
    adresse.name ||
    `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`
  );
};

function ApercuCarte({
  coords,
  onPress,
}: {
  coords: Coordonnees | null;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={styles.carteConteneur}
      onPress={onPress}
      disabled={!coords}
      accessibilityRole="button"
      accessibilityLabel="Ouvrir le lieu sur la carte"
    >
      <View style={styles.grilleLigne}>
        <View style={styles.blocCarte}>
          <View style={styles.bandeClair} />
          <View style={styles.bandeFonce} />
          <View style={styles.bandeClair} />
          <View style={styles.bandeFonce} />
        </View>
        <View style={styles.blocCarte}>
          <View style={styles.bandeClair} />
          <View style={styles.bandeFonce} />
          <View style={styles.bandeClair} />
          <View style={styles.bandeFonce} />
        </View>
      </View>

      <View style={styles.grilleLigne}>
        <View style={styles.blocCarte}>
          <View style={styles.bandeFonce} />
          <View style={styles.bandeClair} />
          <View style={styles.bandeFonce} />
          <View style={styles.bandeClair} />
        </View>
        <View style={styles.blocCarte}>
          <View style={styles.bandeFonce} />
          <View style={styles.bandeClair} />
          <View style={styles.bandeFonce} />
          <View style={styles.bandeClair} />
        </View>
      </View>

      <View style={styles.epingleConteneur} pointerEvents="none">
        <View style={styles.epingleTete}>
          <View style={styles.epingleReflet} />
        </View>
        <View style={styles.epinglePointe} />
      </View>
    </Pressable>
  );
}

export default function DetailScreen({ route, navigation }: DetailScreenProps) {
  const tache = route.params;
  const adresseInitiale = (tache?.address ?? tache?.lieu ?? "").trim();

  const [adresse, setAdresse] = useState<string>(adresseInitiale);
  const [coords, setCoords] = useState<Coordonnees | null>(() => {
    const lat = parserCoordonnee(tache?.latitude);
    const lon = parserCoordonnee(tache?.longitude);
    return lat !== null && lon !== null ? { latitude: lat, longitude: lon } : null;
  });
  const [distance, setDistance] = useState<string | null>(null);
  const [chargementDistance, setChargementDistance] = useState(false);
  const [chargementPosition, setChargementPosition] = useState(false);

  useEffect(() => {
    let actif = true;

    const chargerLocalisationEtDistance = async () => {
      const latParam = parserCoordonnee(tache?.latitude);
      const lonParam = parserCoordonnee(tache?.longitude);
      const lieuParam = (tache?.address ?? tache?.lieu ?? "").trim();

      if (actif) {
        setAdresse(lieuParam);
        setCoords(
          latParam !== null && lonParam !== null
            ? { latitude: latParam, longitude: lonParam }
            : null,
        );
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

        if ((cibleLat === null || cibleLon === null) && lieuParam) {
          const geocodes = await Location.geocodeAsync(lieuParam);
          if (geocodes.length > 0) {
            cibleLat = geocodes[0].latitude;
            cibleLon = geocodes[0].longitude;
            if (actif) {
              setCoords({ latitude: cibleLat, longitude: cibleLon });
            }
          }
        }

        if (!lieuParam && cibleLat !== null && cibleLon !== null) {
          const adresses = await Location.reverseGeocodeAsync({
            latitude: cibleLat,
            longitude: cibleLon,
          });
          if (adresses[0] && actif) {
            setAdresse(
              formaterAdresse(adresses[0], {
                latitude: cibleLat,
                longitude: cibleLon,
              }),
            );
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
  }, [tache?.latitude, tache?.longitude, tache?.lieu, tache?.address]);

  const utiliserPositionActuelle = async () => {
    try {
      setChargementPosition(true);
      const accorde = await demanderPermissionPosition();
      if (!accorde) {
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const nouvellesCoords: Coordonnees = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      };
      setCoords(nouvellesCoords);
      setDistance("0 m");

      const adresses = await Location.reverseGeocodeAsync(nouvellesCoords);
      const nouvelleAdresse = formaterAdresse(adresses[0], nouvellesCoords);
      setAdresse(nouvelleAdresse);

      if (tache?.id && tache?.categorie_id !== undefined) {
        await modifierTache(tache.id, {
          titre: tache.titre ?? "",
          description: tache.description ?? "",
          categorie_id: tache.categorie_id,
          terminee: tache.terminee ? 1 : 0,
          priorite: tache.priorite ?? "normale",
          latitude: nouvellesCoords.latitude,
          longitude: nouvellesCoords.longitude,
          address: nouvelleAdresse,
          photo: tache.photo ?? null,
        });
      }
    } catch (error) {
      console.log("Erreur mise à jour position:", error);
      Alert.alert(
        "Erreur",
        "Impossible de récupérer ou d'enregistrer votre position actuelle.",
      );
    } finally {
      setChargementPosition(false);
    }
  };

  const ouvrirSurCarte = () => {
    if (!coords) {
      return;
    }
    const url = `https://www.google.com/maps/search/?api=1&query=${coords.latitude},${coords.longitude}`;
    Linking.openURL(url).catch(() => {
      Alert.alert("Erreur", "Impossible d'ouvrir l'application de carte.");
    });
  };

  const onModifier = () => {
    navigation.navigate("Modifier", {
      tache: {
        ...tache,
        address: adresse || tache?.address || null,
        latitude: coords?.latitude ?? tache?.latitude ?? null,
        longitude: coords?.longitude ?? tache?.longitude ?? null,
      },
    });
  };

  const texteCoords = coords
    ? `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`
    : null;
  const texteDistance = distance
    ? distance === "Permission refusée" || distance === "Indisponible"
      ? distance
      : `à ${distance} de vous`
    : null;
  const ligneMeta = [texteCoords, texteDistance].filter(Boolean).join(" · ");

  return (
    <SafeAreaView style={styles.ecran}>
      <ScrollView contentContainerStyle={styles.contenu}>
        <Text style={styles.titre}>
          {tache?.titre ?? "Aucune tâche sélectionnée"}
        </Text>

        {!!tache?.categorie && (
          <View style={styles.badgeCategorie}>
            <Text style={styles.texteBadgeCategorie}>{tache.categorie}</Text>
          </View>
        )}

        <View style={styles.carteLieu}>
          <Text style={styles.titreSectionLieu}>📍 Lieu</Text>

          <Text style={styles.texteAdresse}>
            {adresse || "Aucun lieu renseigné"}
          </Text>

          {chargementDistance ? (
            <View style={styles.ligneMetaChargement}>
              <ActivityIndicator size="small" color={COULEURS.muted} />
              <Text style={styles.texteMeta}>Calcul de la distance...</Text>
            </View>
          ) : ligneMeta ? (
            <Text style={styles.texteMeta}>{ligneMeta}</Text>
          ) : null}

          <View style={styles.margeCarte}>
            <ApercuCarte coords={coords} onPress={ouvrirSurCarte} />
          </View>
        </View>

        <Pressable
          style={[
            styles.boutonPosition,
            chargementPosition && styles.boutonDesactive,
          ]}
          onPress={utiliserPositionActuelle}
          disabled={chargementPosition}
        >
          {chargementPosition ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.texteBoutonPosition}>
              Utiliser ma position actuelle
            </Text>
          )}
        </Pressable>

        <View style={styles.carteInfos}>
          <Text style={styles.label}>Description</Text>
          <Text style={styles.valeur}>{tache?.description || "-"}</Text>

          <Text style={styles.label}>Statut</Text>
          <Text style={styles.valeur}>
            {tache?.terminee ? "Terminée" : "À faire"}
          </Text>

          <Text style={styles.label}>Priorité</Text>
          <Text style={styles.valeur}>{tache?.priorite || "-"}</Text>
        </View>

        <Pressable style={styles.boutonModifier} onPress={onModifier}>
          <Text style={styles.texteBoutonModifier}>Modifier</Text>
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
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 32,
  },
  titre: {
    fontSize: 28,
    fontWeight: "700",
    color: "#111111",
    marginBottom: 8,
  },
  badgeCategorie: {
    alignSelf: "flex-start",
    backgroundColor: "#6DD0E1",
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 18,
  },
  texteBadgeCategorie: {
    color: "#1D3C45",
    fontSize: 13,
    fontWeight: "600",
  },
  carteLieu: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  titreSectionLieu: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111111",
    marginBottom: 10,
  },
  texteAdresse: {
    fontSize: 16,
    lineHeight: 22,
    color: "#1C1C1E",
    marginBottom: 6,
  },
  texteMeta: {
    fontSize: 13.5,
    color: "#8E8E93",
  },
  ligneMetaChargement: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  margeCarte: {
    marginTop: 14,
  },
  carteConteneur: {
    height: 152,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
    justifyContent: "space-between",
    gap: 12,
    position: "relative",
  },
  grilleLigne: {
    flex: 1,
    flexDirection: "row",
    gap: 12,
  },
  blocCarte: {
    flex: 1,
    borderRadius: 6,
    overflow: "hidden",
  },
  bandeClair: {
    flex: 1,
    backgroundColor: "#F4F6F8",
  },
  bandeFonce: {
    flex: 1,
    backgroundColor: "#EAEEF2",
  },
  epingleConteneur: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginLeft: -10,
    marginTop: -28,
    alignItems: "center",
    justifyContent: "center",
  },
  epingleTete: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#F04A38",
    justifyContent: "flex-start",
    alignItems: "flex-start",
    paddingTop: 4,
    paddingLeft: 4,
  },
  epingleReflet: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: "rgba(255,255,255,0.45)",
  },
  epinglePointe: {
    width: 3,
    height: 16,
    backgroundColor: "#7FA1B3",
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
    marginTop: -2,
  },
  boutonPosition: {
    marginTop: 16,
    backgroundColor: "#3CA7B8",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  texteBoutonPosition: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  boutonDesactive: {
    opacity: 0.6,
  },
  carteInfos: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    marginTop: 20,
    gap: 6,
  },
  label: {
    fontSize: 13,
    color: COULEURS.muted,
    marginTop: 10,
  },
  valeur: {
    fontSize: 16,
    color: COULEURS.texte,
    fontWeight: "600",
  },
  boutonModifier: {
    marginTop: 20,
    backgroundColor: COULEURS.primaire,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  texteBoutonModifier: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
