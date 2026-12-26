import { Alert, Linking } from 'react-native';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';

const verifierOuDemanderPermission = async ({
  getPermission,
  requestPermission,
  messageBloquee,
  messageRefusee,
  logLabel,
}) => {
  try {
    const existante = await getPermission();
    if (existante.status === 'granted') {
      return true;
    }

    const { status, canAskAgain } = await requestPermission();
    if (status === 'granted') {
      return true;
    }

    if (!canAskAgain) {
      Alert.alert('Permission requise', messageBloquee, [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Ouvrir les paramètres',
          onPress: () => Linking.openSettings(),
        },
      ]);
    } else {
      Alert.alert('Permission refusée', messageRefusee);
    }

    return false;
  } catch (error) {
    console.log(`Erreur permission ${logLabel}:`, error);
    Alert.alert(
      'Erreur',
      `Impossible de vérifier ou demander la permission (${logLabel}).`
    );
    return false;
  }
};

/**
 * Vérifie et demande la permission d'accéder à la position au premier plan.
 * Retourne `true` si la permission est accordée, `false` sinon.
 */
export const demanderPermissionPosition = () =>
  verifierOuDemanderPermission({
    getPermission: () => Location.getForegroundPermissionsAsync(),
    requestPermission: () => Location.requestForegroundPermissionsAsync(),
    messageBloquee:
      'La permission de localisation est bloquée. Activez-la dans les paramètres pour géolocaliser vos tâches.',
    messageRefusee:
      'La permission de localisation est nécessaire pour obtenir votre position.',
    logLabel: 'localisation',
  });

/**
 * Vérifie et demande la permission d'accéder à la caméra.
 */
export const demanderPermissionCamera = () =>
  verifierOuDemanderPermission({
    getPermission: () => ImagePicker.getCameraPermissionsAsync(),
    requestPermission: () => ImagePicker.requestCameraPermissionsAsync(),
    messageBloquee:
      'La permission caméra est bloquée. Activez-la dans les paramètres pour prendre une photo.',
    messageRefusee:
      'La permission caméra est nécessaire pour prendre une photo.',
    logLabel: 'caméra',
  });

/**
 * Vérifie et demande la permission d'accéder à la galerie photos.
 */
export const demanderPermissionGalerie = () =>
  verifierOuDemanderPermission({
    getPermission: () => ImagePicker.getMediaLibraryPermissionsAsync(),
    requestPermission: () => ImagePicker.requestMediaLibraryPermissionsAsync(),
    messageBloquee:
      'La permission galerie est bloquée. Activez-la dans les paramètres pour choisir une photo.',
    messageRefusee:
      'La permission galerie est nécessaire pour choisir une photo.',
    logLabel: 'galerie',
  });
