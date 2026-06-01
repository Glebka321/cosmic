import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";

const LAST_LOCATION_KEY = "cosmic-queue:last-device-location";

export type SavedDeviceLocation = {
  latitude: number;
  longitude: number;
  savedAt: string;
};

export async function requestAndSaveLocationPermission() {
  const current = await Location.getForegroundPermissionsAsync();
  const permission = current.granted ? current : await Location.requestForegroundPermissionsAsync();

  if (!permission.granted) {
    return false;
  }

  try {
    const location = await Location.getLastKnownPositionAsync();

    if (location) {
      await AsyncStorage.setItem(
        LAST_LOCATION_KEY,
        JSON.stringify({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          savedAt: new Date().toISOString()
        } satisfies SavedDeviceLocation)
      );
    }
  } catch (error) {
    console.warn(error);
  }

  return true;
}
