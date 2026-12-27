
import * as Notifications from "expo-notifications";
import { useEffect, useRef, useState } from "react";

import { navigationRef } from "../navigation/navigationService";

interface NotificationState {
  notification?: Notifications.Notification;
}

// Configure notification behavior once.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export default function usePushNotifications(): NotificationState {
  const [notification, setNotification] =
    useState<Notifications.Notification>();

  const handledIds = useRef(new Set<string>());

  const pendingResponse =
    useRef<Notifications.NotificationResponse | null>(null);

  useEffect(() => {
    let estMonte = true;

    const gererReponseNotification = (
      response: Notifications.NotificationResponse
    ) => {
      if (!estMonte) return;

      const requestId = response.notification.request.identifier;

      // Évite la navigation en double.
      if (handledIds.current.has(requestId)) {
        return;
      }

      const data = response.notification.request.content.data;

      if (
        data?.screen !== "Detail" ||
        data?.id === undefined ||
        data?.id === null
      ) {
        return;
      }

      if (!navigationRef.isReady()) {
        pendingResponse.current = response;
        return;
      }

      handledIds.current.add(requestId);
      pendingResponse.current = null;

      try {
        navigationRef.navigate("Tâches", {
          screen: "Accueil",
        });
      } catch (error) {
        handledIds.current.delete(requestId);
        console.error("Erreur de navigation :", error);
      }
    };

    const receivedListener = Notifications.addNotificationReceivedListener(
      (receivedNotification) => {
        if (estMonte) {
          setNotification(receivedNotification);
        }
      }
    );

    const responseListener =
      Notifications.addNotificationResponseReceivedListener(
        gererReponseNotification
      );

    Notifications.getLastNotificationResponseAsync()
      .then((response) => {
        if (estMonte && response) {
          gererReponseNotification(response);
        }
      })
      .catch((error) => {
        console.error("Erreur lecture dernière notification :", error);
      });

    const unsubscribe = navigationRef.addListener("state", () => {
      if (pendingResponse.current && navigationRef.isReady()) {
        gererReponseNotification(pendingResponse.current);
      }
    });

    return () => {
      estMonte = false;

      receivedListener.remove();
      responseListener.remove();
      unsubscribe();
    };
  }, []);

  return {
    notification,
  };
}
