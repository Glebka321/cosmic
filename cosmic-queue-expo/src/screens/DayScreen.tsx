import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useMemo } from "react";
import { Pressable, Text, View } from "react-native";
import { BottomAction } from "../components/layout/BottomAction";
import { Screen } from "../components/layout/Screen";
import {
  getDailyBreakdown,
  getMoonInfo,
  getTodayLabel,
} from "../lib/astrology/day";
import type { RootStackParamList } from "../navigation/types";
import { useAstroMusic } from "../state/AstroMusicContext";
import { useScreenStyles } from "../styles/appStyles";

type DayScreenProps = NativeStackScreenProps<RootStackParamList, "Day">;

export function DayScreen({ navigation }: DayScreenProps) {
  const styles = useScreenStyles();
  const { chart, playlist, week } = useAstroMusic();
  const moon = useMemo(() => getMoonInfo(), []);
  const todayLabel = useMemo(() => getTodayLabel(), []);
  const breakdown = useMemo(
    () => (chart && week ? getDailyBreakdown(chart, week) : ""),
    [chart, week],
  );
  const focus = chart
    ? `${chart.rising.toLowerCase()} rising points to the first room, route, or small move that opens the day.`
    : "";
  const tempo = week
    ? `${week.energy.toLowerCase()}. keep it simple enough to return to.`
    : "";

  if (!chart || !week) {
    return <Screen />;
  }

  return (
    <Screen>
      <View style={styles.dayTitleBlock}>
        <Text style={styles.dayTitle}>{todayLabel}</Text>
      </View>

      <View style={styles.dayBreakdownBlock}>
        <Text style={styles.weekLabel}>TODAY</Text>
        <Text style={styles.dayBody}>{breakdown}</Text>
      </View>

      <View style={styles.daySectionBlock}>
        <Text style={styles.weekLabel}>FOCUS</Text>
        <Text style={styles.dayBody}>{focus}</Text>
      </View>

      <View style={styles.daySectionBlock}>
        <Text style={styles.weekLabel}>TEMPO</Text>
        <Text style={styles.dayBody}>{tempo}</Text>
      </View>

      <View style={styles.daySectionBlock}>
        <Text style={styles.weekLabel}>MOON</Text>
        <Text style={styles.dayBody}>{moon.phaseName}</Text>
      </View>

      {playlist ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate("Playlist")}
          style={({ pressed }) => [
            styles.dayBackLink,
            pressed ? styles.pressed : null,
          ]}
        >
          <Text style={styles.dayBackLinkText}>back to playlist</Text>
        </Pressable>
      ) : (
        <BottomAction
          label="week"
          lowercase
          onPress={() => navigation.navigate("Week")}
        />
      )}
    </Screen>
  );
}
