import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Pressable, Text, View } from "react-native";
import { BottomAction } from "../components/layout/BottomAction";
import { Screen } from "../components/layout/Screen";
import type { RootStackParamList } from "../navigation/types";
import { useAstroMusic } from "../state/AstroMusicContext";
import { useScreenStyles } from "../styles/appStyles";

type WeekScreenProps = NativeStackScreenProps<RootStackParamList, "Week">;

export function WeekScreen({ navigation }: WeekScreenProps) {
  const styles = useScreenStyles();
  const { chart, generatePlaylist, isGenerating, week } = useAstroMusic();

  if (!chart || !week) {
    return <Screen />;
  }

  async function handleGenerate() {
    const didGenerate = await generatePlaylist();

    if (didGenerate) {
      navigation.navigate("Playlist");
    }
  }

  return (
    <Screen>
      <View style={styles.chartBlock}>
        <Text style={styles.weekLabel}>SIGN</Text>
        <Text style={styles.chartLine}>
          {chart.sun} SUN{"\n"}
          {chart.moon} MOON{"\n"}
          {chart.rising} RISING
        </Text>
      </View>

      <Pressable accessibilityRole="button" onPress={() => navigation.navigate("Day")} style={styles.weekDateBlock}>
        <Text style={[styles.weekLabel, styles.rightText]}>WEEK</Text>
        <Text style={[styles.weekDates, styles.rightText]}>{week.rangeLabel}</Text>
      </Pressable>

      <View style={styles.themeBlock}>
        <Text style={styles.weekLabel}>THEME</Text>
        <Text style={styles.energyLine}>{week.energy.toLowerCase()}</Text>
      </View>

      <BottomAction
        disabled={isGenerating}
        label={isGenerating ? "generating" : "generate playlist"}
        lowercase
        onPress={handleGenerate}
        variant="solid"
      />
    </Screen>
  );
}
