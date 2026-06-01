import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import * as Sharing from "expo-sharing";
import { useRef, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { captureRef } from "react-native-view-shot";
import { ShareStoryCard } from "../components/ShareStoryCard";
import { createOrOpenAppleMusicPlaylist } from "../lib/music/appleMusic";
import type { RootStackParamList } from "../navigation/types";
import { useAstroMusic } from "../state/AstroMusicContext";
import { usePlaylistStyles } from "../styles/appStyles";

type PlaylistScreenProps = NativeStackScreenProps<
  RootStackParamList,
  "Playlist"
>;

export function PlaylistScreen({ navigation }: PlaylistScreenProps) {
  const styles = usePlaylistStyles();
  const { chart, playlist, week } = useAstroMusic();
  const shareCardRef = useRef<View>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [isOpeningMusic, setIsOpeningMusic] = useState(false);

  if (!chart || !playlist || !week) {
    return <SafeAreaView style={styles.playlistOuter} />;
  }

  const activeChart = chart;
  const activePlaylist = playlist;
  const activeWeek = week;

  async function shareStory() {
    if (isSharing) {
      return;
    }

    setIsSharing(true);

    try {
      const canShare = await Sharing.isAvailableAsync();

      if (!canShare) {
        Alert.alert(
          "Sharing unavailable",
          "This device cannot open the share sheet right now.",
        );
        return;
      }

      if (!shareCardRef.current) {
        Alert.alert("Story unavailable", "The story card is still loading.");
        return;
      }

      const uri = await captureRef(shareCardRef.current, {
        fileName: "cosmic-queue-story",
        format: "png",
        height: 1920,
        quality: 1,
        result: "tmpfile",
        width: 1080,
      });

      await Sharing.shareAsync(uri, {
        dialogTitle: "Share your Cosmic Queue",
        mimeType: "image/png",
        UTI: "public.png",
      });
    } catch (error) {
      console.warn(error);
      Alert.alert("Could not share", "Try generating the story image again.");
    } finally {
      setIsSharing(false);
    }
  }

  async function openInAppleMusic() {
    if (isOpeningMusic) {
      return;
    }

    setIsOpeningMusic(true);

    try {
      const result = await createOrOpenAppleMusicPlaylist(
        activePlaylist,
        activeWeek,
      );

      if (result.status === "needs-musickit") {
        Alert.alert(
          "Apple Music opened",
          "To create the playlist directly in a user library, add the native MusicKit bridge or provide MusicKit user credentials.",
        );
      }
    } catch (error) {
      console.warn(error);
      Alert.alert("Apple Music unavailable", "Try opening Apple Music again.");
    } finally {
      setIsOpeningMusic(false);
    }
  }

  return (
    <SafeAreaView style={styles.playlistOuter}>
      <View pointerEvents="none" style={styles.shareRenderRoot}>
        <ShareStoryCard
          chart={activeChart}
          playlist={activePlaylist}
          ref={shareCardRef}
          week={activeWeek}
        />
      </View>
      <ScrollView
        contentContainerStyle={styles.playlistContent}
        style={styles.playlistScroll}
      >
        <View style={styles.playlistHeader}>
          {/* <View style={styles.playlistChartBlock}>
            <Text style={styles.weekLabel}>SIGN</Text>
            <Text style={styles.chartLine}>
              {activeChart.sun} SUN{"\n"}
              {activeChart.moon} MOON{"\n"}
              {activeChart.rising} RISING
            </Text>
          </View> */}
          <View style={styles.playlistChartBlock}>
            <Text style={styles.weekLabel}>THEME </Text>
            <Text style={styles.playlistTitle}>
              {activePlaylist.theme.toLowerCase()}
            </Text>
          </View>
          <Text>
            {activeChart.sun} SUN | {activeChart.moon} MOON |
            {activeChart.rising} RISING
          </Text>

          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate("Day")}
            style={styles.playlistWeekBlock}
          >
            <Text style={[styles.weekLabel, styles.rightText]}>WEEK</Text>
            <Text style={[styles.weekDates, styles.rightText]}>
              {activeWeek.rangeLabel}
            </Text>
          </Pressable>
        </View>

        <View style={styles.playlistList}>
          {activePlaylist.playlist.map((song, index) => (
            <View
              style={styles.songRow}
              key={`${song.title}-${song.artist}-${index}`}
            >
              <Text style={styles.songNumber}>
                {String(index + 1).padStart(2, "0")}
              </Text>
              <View style={styles.songBody}>
                <Text style={styles.songText}>
                  {song.title} | {song.artist}{" "}
                </Text>
                <Text style={[styles.songText, styles.songReason]}>
                  {song.reason.toLowerCase()}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.playlistActionRow}>
          <Pressable
            accessibilityRole="button"
            disabled={isSharing}
            onPress={shareStory}
            style={({ pressed }) => [
              styles.shareButton,
              isSharing ? styles.shareButtonDisabled : null,
              pressed && !isSharing ? styles.shareButtonPressed : null,
            ]}
          >
            <Text
              adjustsFontSizeToFit
              minimumFontScale={0.82}
              numberOfLines={1}
              style={styles.shareButtonText}
            >
              {isSharing ? "making story" : "share story"}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            disabled={isOpeningMusic}
            onPress={openInAppleMusic}
            style={({ pressed }) => [
              styles.appleMusicButton,
              isOpeningMusic ? styles.shareButtonDisabled : null,
              pressed && !isOpeningMusic ? styles.shareButtonPressed : null,
            ]}
          >
            <Text
              adjustsFontSizeToFit
              minimumFontScale={0.82}
              numberOfLines={1}
              style={styles.appleMusicButtonText}
            >
              {isOpeningMusic ? "opening apple music" : "open in apple music"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
