import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import TacheCard from '../components/TacheCard';
import { COULEURS } from '../styles/couleurs';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { AccueilStackParamList } from '../navigation/AccueilStack';
import { getTaches, supprimerTache } from '../services/api';

type NavigationProp = NativeStackNavigationProp<AccueilStackParamList, 'Accueil'>;
export interface Tache {
  id: string;
  titre: string;
  categorie: string;
  description: string;
  terminee: boolean;
  priorite: string;
}

export default function AccueilScreen() {
  const [taches, setTaches] = useState<Tache[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const chargerTaches = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      // pour tester
      await new Promise((resolve) => setTimeout(resolve, 800)); // Ajout d'un délai de 500 ms pour simuler le chargement
      const data = await getTaches();
      const listeTaches = Array.isArray(data) ? data : data?.taches ?? [];
      setTaches(listeTaches);
    } catch (err) {
      console.log('Erreur:', err);
      setError('Impossible de charger les tâches. Vérifiez votre connexion.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      chargerTaches();
    }, [chargerTaches])
  );

  

  // Supprimer une tâche
  const supprimer = async (id: string | number) => {
    try {
      await supprimerTache(id);
      chargerTaches();
    } catch (err) {
      console.log(err);
      Alert.alert('Erreur', 'Impossible de supprimer la tâche.');
    }
  };

  const navigation = useNavigation<NavigationProp>();

  return (
    <SafeAreaView style={styles.ecran}>
      <View style={styles.entete}>
        <Text style={styles.titreApp}>TaskFlow</Text>
        <Text style={styles.sousTitre}>Organisez vos tâches du quotidien</Text>
      </View>

      <Pressable
        onPress={() => navigation.navigate('Ajouter')}
        style={styles.boutonAjouter}
      >
        <Text style={styles.texteBoutonAjouter}>Ajouter une tâche</Text>
      </Pressable>

      {loading ? (
        <View style={styles.centreEtat}>
          <ActivityIndicator size="large" color={COULEURS.primaire} />
          <Text style={styles.texteEtat}>Chargement des tâches...</Text>
        </View>
      ) : error ? (
        <View style={styles.centreEtat}>
          <Text style={styles.titreErreur}>Une erreur est survenue</Text>
          <Text style={styles.texteErreur}>{error}</Text>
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
                navigation.navigate('Detail', {
                  id: item.id,
                  titre: item.titre,
                  categorie: item.categorie,
                  description: item.description,
                  terminee: item.terminee,
                  priorite: item.priorite,
                })
              }
            >
              <TacheCard
                titre={item.titre}
                categorie={item.categorie}
                terminee={item.terminee}
                priorite={item.priorite}
                onSupprimer={() => supprimer(item.id)}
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
    flexDirection: 'column',
    gap: 4,
  },
  titreApp: {
    fontSize: 28,
    fontWeight: 'bold',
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
    alignItems: 'center',
  },
  texteBoutonAjouter: {
    color: COULEURS.primaire,
    fontWeight: '600',
    fontSize: 15,
  },
  centreEtat: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 12,
  },
  texteEtat: {
    fontSize: 15,
    color: COULEURS.muted,
    textAlign: 'center',
  },
  titreErreur: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COULEURS.primaire,
    textAlign: 'center',
  },
  texteErreur: {
    fontSize: 14,
    color: '#D32F2F',
    textAlign: 'center',
  },
  boutonReessayer: {
    marginTop: 8,
    backgroundColor: COULEURS.primaire,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  texteBoutonReessayer: {
    color: '#FFFFFF',
    fontWeight: '600',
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
