import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const CLE_TOKEN = "taskflow_auth_token";
const CLE_USER = "taskflow_auth_user";

export const stockerToken = async (token) => {
  if (Platform.OS === "web") {
    await AsyncStorage.setItem(CLE_TOKEN, token);
    return;
  }
  await SecureStore.setItemAsync(CLE_TOKEN, token);
};

export const recupererToken = async () => {
  if (Platform.OS === "web") {
    return AsyncStorage.getItem(CLE_TOKEN);
  }
  return SecureStore.getItemAsync(CLE_TOKEN);
};

export const supprimerToken = async () => {
  if (Platform.OS === "web") {
    await AsyncStorage.removeItem(CLE_TOKEN);
    return;
  }
  await SecureStore.deleteItemAsync(CLE_TOKEN);
};

export const stockerUtilisateur = async (user) => {
  await AsyncStorage.setItem(CLE_USER, JSON.stringify(user));
};

export const recupererUtilisateur = async () => {
  const brut = await AsyncStorage.getItem(CLE_USER);
  return brut ? JSON.parse(brut) : null;
};

export const enregistrerSession = async (token, user) => {
  if (token) {
    await stockerToken(token);
  }
  if (user) {
    await stockerUtilisateur(user);
  }
};

export const supprimerSession = async () => {
  await supprimerToken();
  await AsyncStorage.removeItem(CLE_USER);
};
