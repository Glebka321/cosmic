import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { BottomAction } from "../components/layout/BottomAction";
import { Screen } from "../components/layout/Screen";
import {
  requestAndSchedulePlaylistNotifications
} from "../lib/notifications/playlistNotifications";
import { requestAndSaveLocationPermission } from "../lib/permissions/location";
import type { RootStackParamList } from "../navigation/types";
import { useAstroMusic } from "../state/AstroMusicContext";
import { useScreenStyles } from "../styles/appStyles";

type PermissionsScreenProps = NativeStackScreenProps<RootStackParamList, "Permissions">;

export function PermissionsScreen({ navigation }: PermissionsScreenProps) {
  const styles = useScreenStyles();
  const { completeOnboarding } = useAstroMusic();
  const [notificationStatus, setNotificationStatus] = useState("not set");
  const [locationStatus, setLocationStatus] = useState("not set");
  const [isRequesting, setIsRequesting] = useState(false);

  async function requestNotifications() {
    setIsRequesting(true);

    try {
      const allowed = await requestAndSchedulePlaylistNotifications();
      setNotificationStatus(allowed ? "allowed" : "not now");
    } catch (error) {
      console.warn(error);
      setNotificationStatus("not now");
    } finally {
      setIsRequesting(false);
    }
  }

  async function requestLocation() {
    setIsRequesting(true);

    try {
      const allowed = await requestAndSaveLocationPermission();
      setLocationStatus(allowed ? "allowed" : "not now");
    } catch (error) {
      console.warn(error);
      setLocationStatus("not now");
    } finally {
      setIsRequesting(false);
    }
  }

  async function continueToWeek() {
    await completeOnboarding();
    navigation.navigate("Week");
  }

  return (
    <Screen>
      <View style={styles.permissionIntroBlock}>
        <Text style={styles.fieldLabel}>SETUP</Text>
        <Text style={styles.permissionTitle}>stay close to the queue</Text>
      </View>

      <View style={styles.permissionBlock}>
        <Text style={styles.permissionLabel}>NOTIFICATIONS</Text>
        <Text style={styles.permissionBody}>monday at 12pm eastern. new playlist for you.</Text>
        <Pressable
          accessibilityRole="button"
          disabled={isRequesting}
          onPress={requestNotifications}
          style={styles.permissionButton}
        >
          <Text style={styles.permissionButtonText}>
            {notificationStatus === "not set" ? "allow" : notificationStatus}
          </Text>
        </Pressable>
      </View>

      <View style={[styles.permissionBlock, styles.permissionLocationBlock]}>
        <Text style={styles.permissionLabel}>LOCATION</Text>
        <Text style={styles.permissionBody}>local sky details for the day view.</Text>
        <Pressable
          accessibilityRole="button"
          disabled={isRequesting}
          onPress={requestLocation}
          style={styles.permissionButton}
        >
          <Text style={styles.permissionButtonText}>
            {locationStatus === "not set" ? "allow" : locationStatus}
          </Text>
        </Pressable>
      </View>

      <BottomAction label="CONTINUE" onPress={continueToWeek} />
    </Screen>
  );
}
