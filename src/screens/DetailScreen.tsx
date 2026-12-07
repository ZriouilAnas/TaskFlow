import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, Pressable } from 'react-native';
import { COULEURS } from '../styles/couleurs';

type DetailScreenProps = {
  navigation: any;
  route: {
    params?: {
      titre?: string;
      categorie?: string;
      description?: string;
      terminee?: boolean;
      priorite?: string;
    };
  };
};

export default function DetailScreen({ route, navigation }: DetailScreenProps) {
  const tache = route.params;
  const onModifier = () => {
    navigation.navigate('Modifier', {
      tache: tache,
    });
  };
  return (
    <SafeAreaView style={styles.ecran}>
      <View style={styles.contenu}>
        <Text style={styles.titre}>Détail de la tâche</Text>

        <View style={styles.carte}>
          <Text style={styles.label}>Titre</Text>
          <Text style={styles.valeur}>{tache?.titre ?? 'Aucune tâche sélectionnée'}</Text>

          <Text style={styles.label}>Catégorie</Text>
          <Text style={styles.valeur}>{tache?.categorie ?? '-'}</Text>
          
          <Text style={styles.label}>Description</Text>
          <Text style={styles.valeur}>{tache?.description ?? '-'}</Text>
         
          <Text style={styles.label}>Statut</Text>
          <Text style={styles.valeur}>
            {tache?.terminee ? 'Terminée' : 'À faire'}
          </Text>
          <Text style={styles.label}>Priorité</Text>
          <Text style={styles.valeur}>{tache?.priorite ?? '-'}</Text>
          
        </View>
        <Pressable style={styles.bouton} onPress={onModifier}>
            <Text style={styles.texteBouton}>
              Modifier
            </Text>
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
  carte: {
    backgroundColor: '#fff',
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
    fontWeight: '600',
  },
  bouton: {
    marginTop: 24,
    backgroundColor: COULEURS.primaire,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  texteBouton: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
