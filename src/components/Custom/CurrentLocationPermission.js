import { Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const CurrentLocationPermission = async (message) => {
  try {
    const alreadyShown = await AsyncStorage.getItem("locationAlertShown_upload");
    if (alreadyShown === "true") return true;

    return new Promise((resolve) => {
      Alert.alert(
        "Location Access Required",
        message,
        [
          {
            text: "OK",
            onPress: async () => {
              await AsyncStorage.setItem("locationAlertShown_upload", "true");
              resolve(true);
            },
          },
        ],
        { cancelable: false }
      );
    });
  } catch (err) {
    console.warn("Error showing permission message:", err);
    return false;
  }
};
