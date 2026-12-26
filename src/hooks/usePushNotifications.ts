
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
    let isMounted = true;

    console.log("Notification hook mounted");

    const handleNotificationResponse = (
      response: Notifications.NotificationResponse
    ) => {
      if (!isMounted) return;

      const requestId = response.notification.request.identifier;

      // Prevent duplicate navigation.
      if (handledIds.current.has(requestId)) {
        console.log("Notification already handled:", requestId);
        return;
      }

      const data = response.notification.request.content.data;

      console.log("Notification data:", data);

      if (
        data?.screen !== "Detail" ||
        data?.id === undefined ||
        data?.id === null
      ) {
        console.log("Invalid notification payload");
        return;
      }

      if (!navigationRef.isReady()) {
        console.log("Navigation not ready, saving response");
        pendingResponse.current = response;
        return;
      }

      const taskId = String(data.id);

      handledIds.current.add(requestId);
      pendingResponse.current = null;

      try {
        console.log("Navigating to task:", taskId);

        navigationRef.navigate("Tâches", {
            screen: "Accueil",
            });

            console.log("Navigated to Accueil");

        console.log("Navigation dispatched");
      } catch (error) {
        handledIds.current.delete(requestId);
        console.error("Navigation error:", error);
      }
    };

    // Listen for received notifications.
    const receivedListener =
      Notifications.addNotificationReceivedListener(
        (receivedNotification) => {
          if (isMounted) {
            console.log("Notification received:", receivedNotification);
            setNotification(receivedNotification);
          }
        }
      );

    // Listen for notification taps.
    const responseListener =
      Notifications.addNotificationResponseReceivedListener(
        handleNotificationResponse
      );

    // Handle notification taps when app was closed.
    Notifications.getLastNotificationResponseAsync()
      .then((response) => {
        if (isMounted && response) {
          handleNotificationResponse(response);
        }
      })
      .catch((error) => {
        console.error("Error getting notification response:", error);
      });

    // Process pending navigation when navigator becomes ready.
    const unsubscribe = navigationRef.addListener("state", () => {
      if (pendingResponse.current && navigationRef.isReady()) {
        handleNotificationResponse(pendingResponse.current);
      }
    });

    return () => {
      isMounted = false;

      receivedListener.remove();
      responseListener.remove();
      unsubscribe();
    };
  }, []);

  return {
    notification,
  };
}
