
import * as Notifications from "expo-notifications";

export async function sendLocalNotification(
  id: string,
  titre: string
) {
  const { status: existingStatus } =
    await Notifications.getPermissionsAsync();

  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } =
      await Notifications.requestPermissionsAsync();

    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.log("Notification permission not granted");
    return;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Rappel de tâche 🔔",
      body: `N'oubliez pas : ${titre}`,
      data: {
        screen: "Detail",
        id: "2",
      },
    },
    trigger: null,
  });
}
