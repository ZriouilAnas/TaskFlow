
import { createNavigationContainerRef } from "@react-navigation/native";
import type { AppTabParamList } from "./AppNavigator";

export const navigationRef =
  createNavigationContainerRef<AppTabParamList>();
