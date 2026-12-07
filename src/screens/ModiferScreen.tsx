
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  Pressable,
  Alert,
  Switch,
} from 'react-native';

import { COULEURS } from '../styles/couleurs';
import { modifierTache } from '../services/api';

export default function ModifierScreen({ route, navigation }: any) {
  const { tache } = route.params;

  const [titre, setTitre] = useState(tache.titre || '');
  const [description, setDescription] = useState(tache.description || '');
  const [categorie, setCategorie] = useState(tache.categorie || '');
  const [terminee, setTerminee] = useState(tache.terminee || false);
  const [priorite, setPriorite] = useState(tache.priorite || '');

  const modifier = async () => {
    if (!titre.trim()) {
      Alert.alert('Erreur', 'Le titre est obligatoire');
      return;
    }

    try {
      await modifierTache(tache.id, {
        titre,
        description,
        categorie,
        terminee,
        priorite,
      });

      Alert.alert(
        'Succès',
        'La tâche a été modifiée avec succès !',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.log(error);
      Alert.alert('Erreur', 'Impossible de modifier la tâche');
    }
  };

  return (
    <SafeAreaView style={styles.ecran}>
      <View style={styles.contenu}>
        <Text style={styles.titre}>Modifier une tâche</Text>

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

        <TextInput
          style={styles.champ}
          placeholder="Catégorie"
          value={categorie}
          onChangeText={setCategorie}
        />

        <View style={styles.ligneSwitch}>
          <Text style={styles.label}>
            {terminee ? 'Terminé' : 'Non terminé'}
          </Text>

          <Switch
            value={terminee}
            onValueChange={setTerminee}
            trackColor={{ false: '#ccc', true: '#4CAF50' }}
            thumbColor="#fff"
          />
        </View>

        <TextInput
          style={styles.champ}
          placeholder="Priorité"
          value={priorite}
          onChangeText={setPriorite}
        />

        <Pressable style={styles.bouton} onPress={modifier}>
          <Text style={styles.texteBouton}>Enregistrer les modifications</Text>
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
  },
  titre: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COULEURS.primaire,
    marginBottom: 24,
  },
  champ: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    marginBottom: 16,
    color: COULEURS.texte,
  },
  ligneSwitch: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  label: {
    fontSize: 16,
    color: COULEURS.texte,
  },
  bouton: {
    backgroundColor: COULEURS.primaire,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  texteBouton: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
