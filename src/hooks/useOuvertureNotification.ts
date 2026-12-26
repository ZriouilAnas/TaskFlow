import { useNavigation } from "@react-navigation/native";
import * as Notifications from "expo-notifications";
import { useEffect } from "react";

export default function useOuvertureNotification() {
  const navigation = useNavigation<any>();

  useEffect(() => {
    const ouvrirDetail = (response: Notifications.NotificationResponse) => {
      const tacheId = response.notification.request.content.data?.tacheId;
      const tache: any = response.notification.request.content.data?.tache;
      console.log("Notification opened avec tacheId:", tacheId);
      if (tacheId) {
        alert(`Notification ouverte pour la tâche : ${tache.titre}`);
      }
    };

    // Quand l'utilisateur touche une notification
    const subscription =
      Notifications.addNotificationResponseReceivedListener(ouvrirDetail);

    // Si l'application était complètement fermée
    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response) {
        ouvrirDetail(response);
        Notifications.clearLastNotificationResponseAsync();
      }
    });

    return () => subscription.remove();
  }, [navigation]);
}
