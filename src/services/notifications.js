import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";

const UNE_HEURE_MS = 60 * 60 * 1000;
const PREFIXE = "rappel_tache_";

export async function planifierRappel(tache) {
  if (!tache?.date_echeance || !tache?.id) return null;

  const rappel = new Date(
    new Date(tache.date_echeance).getTime() - UNE_HEURE_MS,
  );

  if (rappel <= new Date()) return null;

  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== "granted") return null;

  // Annuler l'ancien rappel s'il existe
  await annulerRappel(tache.id);

  const identifiant = await Notifications.scheduleNotificationAsync({
    content: {
      title: `⏰ Rappel : ${tache.titre}`,
      body: "Échéance dans 1 heure",
      data: { tacheId: tache.id, tache: tache },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: rappel,
    },
  });

  // Conserver l'identifiant
  await AsyncStorage.setItem(PREFIXE + tache.id, identifiant);

  return identifiant;
}

export async function annulerRappel(tacheId) {
  const cle = PREFIXE + tacheId;

  const identifiant = await AsyncStorage.getItem(cle);

  if (identifiant) {
    await Notifications.cancelScheduledNotificationAsync(identifiant);
    await AsyncStorage.removeItem(cle);
  }
}
