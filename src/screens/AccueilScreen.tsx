import {
  useFocusEffect,
  useIsFocused,
  useNavigation,
} from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View
} from "react-native";
import TacheCard from "../components/TacheCard";
import usePushNotifications from "../hooks/usePushNotifications";
import { useSecousse } from "../hooks/useSecousse";
import { useTempsReel } from "../hooks/useTempsReel";
import type { AccueilStackParamList } from "../navigation/AccueilStack";
import { getTaches, supprimerTache } from "../services/api";
import { annulerRappel } from "../services/notifications";
import { COULEURS } from "../styles/couleurs";

type NavigationProp = NativeStackNavigationProp<
  AccueilStackParamList,
  "Accueil"
>;
export interface Tache {
  id: string;
  titre: string;
  categorie: string;
  categorie_id?: number;
  description: string;
  terminee: boolean;
  priorite: string;
  lieu?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  address?: string | null;
  photo?: string | null;

  date_echeance?: string | null;
}

export default function AccueilScreen() {
  const [taches, setTaches] = useState<Tache[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [bandeauRafraichie, setBandeauRafraichie] = useState(false);
  const timerBandeauRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const estActif = useIsFocused();

  usePushNotifications();

  const chargerTaches = useCallback(async () => {
    try {
      setChargement(true);
      setErreur(null);
      await new Promise((resolve) => setTimeout(resolve, 800));
      const data = await getTaches();
      const listeTaches = Array.isArray(data) ? data : (data?.taches ?? []);
      setTaches(listeTaches);
      return true;
    } catch {
      setErreur("Impossible de charger les tâches. Vérifiez votre connexion.");
      return false;
    } finally {
      setChargement(false);
    }
  }, []);

  const rafraichirParSecousse = useCallback(async () => {
    const succes = await chargerTaches();
    if (!succes) {
      return;
    }

    setBandeauRafraichie(true);
    if (timerBandeauRef.current) {
      clearTimeout(timerBandeauRef.current);
    }
    timerBandeauRef.current = setTimeout(() => {
      setBandeauRafraichie(false);
    }, 2000);
  }, [chargerTaches]);

  useSecousse(rafraichirParSecousse, estActif);
  useTempsReel(setTaches);

  useEffect(() => {
    return () => {
      if (timerBandeauRef.current) {
        clearTimeout(timerBandeauRef.current);
      }
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      chargerTaches();
    }, [chargerTaches]),
  );

  // Supprimer une tâche avec confirmation
  const executerSuppression = async (id: string | number) => {
    try {
      await supprimerTache(id);
      await annulerRappel(id);
      chargerTaches();
    } catch {
      Alert.alert("Erreur", "Impossible de supprimer la tâche.");
    }
  };

  const confirmerSuppression = (id: string | number, titre: string) => {
    Alert.alert(
      `Êtes-vous sûr de supprimer ${titre} ?`,
      `La tâche ${titre} avec l'id : ${id} sera définitivement supprimée.`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: () => executerSuppression(id),
        },
      ],
    );
  };

  const navigation = useNavigation<NavigationProp>();

  return (
    <SafeAreaView style={styles.ecran}>
      <View style={styles.entete}>
        <Text style={styles.titreApp}>TaskFlow</Text>
        <Text style={styles.sousTitre}>Organisez vos tâches du quotidien</Text>
      </View>

      <Pressable
        onPress={() => navigation.navigate("Ajouter")}
        style={styles.boutonAjouter}
      >
        <Text style={styles.texteBoutonAjouter}>Ajouter une tâche</Text>
      </Pressable>

      {bandeauRafraichie && (
        <View style={styles.bandeau}>
          <Text style={styles.texteBandeau}>Liste rafraîchie</Text>
        </View>
      )}

      {chargement ? (
        <View style={styles.centreEtat}>
          <ActivityIndicator size="large" color={COULEURS.primaire} />
          <Text style={styles.texteEtat}>Chargement des tâches...</Text>
        </View>
      ) : erreur ? (
        <View style={styles.centreEtat}>
          <Text style={styles.titreErreur}>Une erreur est survenue</Text>
          <Text style={styles.texteErreur}>{erreur}</Text>
          <Pressable style={styles.boutonReessayer} onPress={chargerTaches}>
            <Text style={styles.texteBoutonReessayer}>Réessayer</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          style={styles.liste}
          contentContainerStyle={styles.contenuListe}
          data={taches}
          keyExtractor={(item, index) => String(item.id ?? index)}
          ListEmptyComponent={
            <View style={styles.centreEtat}>
              <Text style={styles.texteEtat}>Aucune tâche pour le moment.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() =>
                navigation.navigate("Detail", {
                  id: item.id,
                  titre: item.titre,
                  categorie: item.categorie,
                  categorie_id: item.categorie_id,
                  description: item.description,
                  terminee: item.terminee,
                  priorite: item.priorite,
                  lieu: item.lieu ?? item.address,
                  address: item.address ?? item.lieu,
                  latitude: item.latitude,
                  longitude: item.longitude,
                  date_echeance: item.date_echeance,
                  photo: item.photo,
                })
              }
            >
              <TacheCard
                titre={item.titre}
                categorie={item.categorie}
                terminee={item.terminee}
                priorite={item.priorite}
                onSupprimer={() => confirmerSuppression(item.id, item.titre)}
              />
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ecran: {
    flex: 1,
    backgroundColor: COULEURS.fond,
  },
  entete: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 16,
    flexDirection: "column",
    gap: 4,
  },
  titreApp: {
    fontSize: 28,
    fontWeight: "bold",
    color: COULEURS.primaire,
  },
  sousTitre: {
    fontSize: 15,
    color: COULEURS.muted,
  },
  boutonAjouter: {
    padding: 12,
    backgroundColor: COULEURS.accent,
    borderRadius: 8,
    marginHorizontal: 20,
    marginBottom: 10,
    alignItems: "center",
  },
  texteBoutonAjouter: {
    color: COULEURS.primaire,
    fontWeight: "600",
    fontSize: 15,
  },
  bandeau: {
    backgroundColor: COULEURS.primaire,
    marginHorizontal: 20,
    marginBottom: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  texteBandeau: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
  },
  centreEtat: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    gap: 12,
  },
  texteEtat: {
    fontSize: 15,
    color: COULEURS.muted,
    textAlign: "center",
  },
  titreErreur: {
    fontSize: 18,
    fontWeight: "bold",
    color: COULEURS.primaire,
    textAlign: "center",
  },
  texteErreur: {
    fontSize: 14,
    color: "#D32F2F",
    textAlign: "center",
  },
  boutonReessayer: {
    marginTop: 8,
    backgroundColor: COULEURS.primaire,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  texteBoutonReessayer: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 15,
  },
  liste: {
    flex: 1,
  },
  contenuListe: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 12,
    flexGrow: 1,
  },
});
