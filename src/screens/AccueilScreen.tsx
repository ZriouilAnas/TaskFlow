import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Pressable,
   FlatList,
} from 'react-native';
import TacheCard from '../components/TacheCard';
import { COULEURS } from '../styles/couleurs';

export interface Tache {
  id: string;
  titre: string;
  categorie: string;
  terminee: boolean;
}

export default function AccueilScreen() {
  const [taches, setTaches] = useState<Tache[]>([
    { id: '1', titre: 'Créer la maquette', categorie: 'Design', terminee: true },
    { id: '2', titre: 'Installer Expo', categorie: 'Setup', terminee: true },
    { id: '3', titre: 'Composant TacheCard', categorie: 'Dev', terminee: false },
    { id: '4', titre: "Écran d'accueil", categorie: 'Dev', terminee: false },
    { id: '5', titre: 'Tester sur téléphone', categorie: 'QA', terminee: false },
  ]);

  const basculerTache = (id: string): void => {
    setTaches((tachesPrecedentes) =>
      tachesPrecedentes.map((tache) =>
        tache.id === id ? { ...tache, terminee: !tache.terminee } : tache
      )
    );
  };

  const supprimerTache = (id: string): void => {
    alert('Supprimer la tâche');
    setTaches((tachesPrecedentes) =>
      tachesPrecedentes.filter((tache) => tache.id !== id)
    );
  };

  return (
    <SafeAreaView style={styles.ecran}>
      <View style={styles.entete}>
        <Text style={styles.titreApp}>TaskFlow</Text>
        <Text style={styles.sousTitre}>Organisez vos tâches du quotidien</Text>
      </View>

      <ScrollView
        style={styles.liste}
        contentContainerStyle={styles.contenuListe}
        showsVerticalScrollIndicator={false}
      >
         <FlatList
      data={taches}
      keyExtractor={item => item.id}
      renderItem={({ item }) => (
         <Pressable onPress={() => basculerTache(item.id)}>
          <TacheCard
            titre={item.titre}
            categorie={item.categorie}
            terminee={item.terminee}
            onSupprimer={() => supprimerTache(item.id)}

          />
          </Pressable>
        )}
    />



       
      </ScrollView>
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
  liste: {
    flex: 1,
  },
  contenuListe: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 12,
  },
  item: {
    gap: 8,
  },
  boutonSupprimer: {
    alignSelf: 'flex-start',
  },
  texteSupprimer: {
    color: 'red',
  },
});
