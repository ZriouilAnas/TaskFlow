import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { COULEURS } from '../styles/couleurs';

export default function ProfilScreen() {
  return (
    <SafeAreaView style={styles.ecran}>
      <View style={styles.contenu}>
        <Text style={styles.titre}>Profil</Text>
        <Text style={styles.nom}>Votre nom</Text>
        <Text style={styles.info}>email@exemple.com</Text>
        <Text style={styles.info}>Membre depuis 2026</Text>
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  titre: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COULEURS.primaire,
    marginBottom: 16,
  },
  nom: {
    fontSize: 22,
    fontWeight: '600',
    color: COULEURS.texte,
    marginBottom: 8,
  },
  info: {
    fontSize: 16,
    color: COULEURS.muted,
    marginTop: 4,
  },
});
