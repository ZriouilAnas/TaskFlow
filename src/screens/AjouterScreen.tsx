import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  Pressable,
  Alert,
  Switch
} from 'react-native';
import { COULEURS } from '../styles/couleurs';
import { creerTache } from '../services/api';

export default function AjouterScreen() {
  const [titre, setTitre] = useState('');
  const [description, setDescription] = useState('');
  const [categorie, setCategorie] = useState('');
  const [terminee, setTerminee] = useState(false);
  const [priorite, setPriorite] = useState('');


  const ajouterTache = async () => {
      try {
        await creerTache({
          titre: titre,
          description: description,
          categorie_id: categorie,
          terminee: terminee,
          priorite: priorite,
        });
  
        Alert.alert('Succès', 'La tâche a été ajoutée avec succès !');
        navigation.back(); // Retour à l'écran précédent après l'ajout
      } catch (error) {
        console.log(error);
      }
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

       <View style={{
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  }}>
    <Text>{terminee ? 'Terminé' : 'Non terminé'}</Text>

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
