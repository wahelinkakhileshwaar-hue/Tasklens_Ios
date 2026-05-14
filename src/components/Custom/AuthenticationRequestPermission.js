import { Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const AuthenticationRequestPermission = async (message) => {
  const alreadyShown = await AsyncStorage.getItem("locationAlertShown");
  if (alreadyShown === "true") return true; // Already shown, continue

  return new Promise((resolve) => {
    Alert.alert(
      "Background Location Access Required",
      message,
      [
        {
          text: "OK",
          onPress: async () => {
            await AsyncStorage.setItem("locationAlertShown", "true");
            resolve(true); // Proceed after alert confirmation
          },
        },
      ],
      { cancelable: false }
    );
  });
};
