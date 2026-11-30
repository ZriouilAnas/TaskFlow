import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  Pressable,
  Alert,
} from 'react-native';
import { COULEURS } from '../styles/couleurs';

export default function AjouterScreen() {
  const [titre, setTitre] = useState('');
  const [categorie, setCategorie] = useState('');

  const ajouterTache = () => {
    if (!titre.trim() || !categorie.trim()) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs.');
      return;
    }

    Alert.alert('Succès', 'Tâche ajoutée.');
    setTitre('');
    setCategorie('');
  };

  return (
    <SafeAreaView style={styles.ecran}>
      <View style={styles.contenu}>
        <Text style={styles.titre}>Ajouter une tâche</Text>

        <TextInput
          style={styles.champ}
          placeholder="Titre"
          value={titre}
          onChangeText={setTitre}
        />

        <TextInput
          style={styles.champ}
          placeholder="Catégorie"
          value={categorie}
          onChangeText={setCategorie}
        />

        <Pressable style={styles.bouton} onPress={ajouterTache}>
          <Text style={styles.texteBouton}>Enregistrer</Text>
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
