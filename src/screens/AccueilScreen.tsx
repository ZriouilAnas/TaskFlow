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
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { AccueilStackParamList } from '../navigation/AccueilStack';


type NavigationProp = NativeStackNavigationProp<AccueilStackParamList, 'Accueil'>;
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


  const navigation = useNavigation<NavigationProp>();

  return (
    <SafeAreaView style={styles.ecran}>
      <View style={styles.entete}>
        <Text style={styles.titreApp}>TaskFlow</Text>
        <Text style={styles.sousTitre}>Organisez vos tâches du quotidien</Text>
      </View>
    <Pressable onPress={() => navigation.navigate('Ajouter')} style={{ padding: 10, backgroundColor: COULEURS.accent, borderRadius: 8, marginHorizontal: 20, marginBottom: 10 }}>
      <Text>Ajouter une tâche</Text>
    </Pressable>
      
         <FlatList
         style={styles.liste}
      contentContainerStyle={styles.contenuListe}
      data={taches}
      keyExtractor={item => item.id}
      renderItem={({ item }) => (
         <Pressable onPress={() =>
              navigation.navigate('Detail', {
                id: item.id,
                titre: item.titre,
                categorie: item.categorie,
                terminee: item.terminee,
                
              })
            }>
          <TacheCard
            titre={item.titre}
            categorie={item.categorie}
            terminee={item.terminee}
            onSupprimer={() => supprimerTache(item.id)}
            
          />
          </Pressable>
        )}
    />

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
