import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COULEURS } from '../styles/couleurs';
import { Pressable } from 'react-native';

export interface TacheCardProps {
  titre: string;
  categorie: string;
  terminee: boolean;
  priorite: string;
  onSupprimer: () => void;
 
}

export default function TacheCard({ titre, categorie, terminee, onSupprimer }: TacheCardProps) {
  return (
    <View style={terminee ? styles.carteTerminee : styles.carte}>
      <View style={styles.entete}>
        <Text style={terminee ? styles.titreTermine : styles.titre}>
          {titre}
        </Text>
        <Text style={terminee ? styles.indicateurFait : styles.indicateurEnCours}>
          {terminee ? '✓ terminée' : '○ A faire'}
        </Text>
      </View>
    <View style={styles.leftContainer}>
  <View style={styles.badge}>
    <Text style={styles.badgeTexte}>{categorie}</Text>
  </View>

   <Pressable onPress={onSupprimer} hitSlop={10}>
            <Text style={styles.supprimer}>Supprimer</Text>
          </Pressable>
        
</View>
      
    </View>
  );
}

const styles = StyleSheet.create({
  carte: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    // borderLeftWidth: 4,
    // borderLeftColor: COULEURS.accent,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  carteTerminee: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    // borderLeftWidth: 4,
    // borderLeftColor: COULEURS.muted,
    // opacity: 0.7,
    elevation: 1,
  },
  entete: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titre: {
    flex: 1,
    marginRight: 8,
    fontSize: 16,
    fontWeight: 'bold',
    color: COULEURS.texte,
  },
  titreTermine: {
    flex: 1,
    marginRight: 8,
    fontSize: 16,
    fontWeight: 'bold',
    color: COULEURS.primaire,
    // textDecorationLine: 'line-through',
  },
  indicateurFait: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COULEURS.accent,
  },
  indicateurEnCours: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COULEURS.muted,
  },
  badge: {
    alignSelf: 'flex-start',
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: COULEURS.accent,
  },
  badgeTexte: {
    fontSize: 12,
    fontWeight: '600',
    color: COULEURS.primaire,
  },
 leftContainer: {
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: 6,
},
supprimer: {
  fontSize: 12,
  color: 'red',
  padding : 6
},
modifier: {
  fontSize: 12,
  color: COULEURS.accent,
  padding: 6
},
});
