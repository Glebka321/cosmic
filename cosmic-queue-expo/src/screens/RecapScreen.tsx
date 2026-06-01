import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Text, View } from "react-native";
import { BottomAction } from "../components/layout/BottomAction";
import { Screen } from "../components/layout/Screen";
import {
  formatBirthTime,
  formatPlace,
  formatRecapBirthDate,
} from "../lib/astrology/format";
import type { RootStackParamList } from "../navigation/types";
import { useAstroMusic } from "../state/AstroMusicContext";
import { useScreenStyles } from "../styles/appStyles";

type RecapScreenProps = NativeStackScreenProps<RootStackParamList, "Recap">;

export function RecapScreen({ navigation }: RecapScreenProps) {
  const styles = useScreenStyles();
  const { chart, isOnboardingComplete, profile } = useAstroMusic();

  if (!profile || !chart) {
    return <Screen />;
  }

  return (
    <Screen>
      <View style={styles.recapBody}>
        <Text style={styles.recapSign}>{chart.sun}</Text>

        <View style={[styles.recapDetail, styles.recapDate]}>
          <Text style={[styles.fieldLabel, styles.recapLabel]}>BIRTH DATE</Text>
          <Text style={[styles.fieldValue, styles.recapValue]}>
            {formatRecapBirthDate(profile.birthDate)}
          </Text>
        </View>

        <View style={[styles.recapDetail, styles.recapTime]}>
          <Text style={[styles.fieldLabel, styles.recapLabel, styles.rightText]}>
            BIRTH TIME
          </Text>
          <Text style={[styles.fieldValue, styles.recapValue, styles.rightText]}>
            {formatBirthTime(profile.birthTime)}
          </Text>
        </View>

        <View style={[styles.recapDetail, styles.recapPlace]}>
          <Text style={[styles.fieldLabel, styles.recapLabel]}>BIRTH PLACE</Text>
          <Text style={[styles.fieldValue, styles.recapValue]}>
            {formatPlace(profile.place.label)}
          </Text>
        </View>
      </View>

      <BottomAction
        label="CONTINUE"
        onPress={() =>
          navigation.navigate(isOnboardingComplete ? "Week" : "Permissions")
        }
      />
    </Screen>
  );
}
