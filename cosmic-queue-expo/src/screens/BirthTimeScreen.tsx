import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { PickerScreen } from "../components/layout/PickerScreen";
import { TimeWheelPicker } from "../components/wheel/TimeWheelPicker";
import { formatBirthTime } from "../lib/astrology/format";
import type { RootStackParamList } from "../navigation/types";
import { useAstroMusic } from "../state/AstroMusicContext";

type BirthTimeScreenProps = NativeStackScreenProps<RootStackParamList, "BirthTime">;

export function BirthTimeScreen({ navigation }: BirthTimeScreenProps) {
  const { birthTime, setBirthTime } = useAstroMusic();

  return (
    <PickerScreen
      label="BIRTH TIME"
      onNext={() => navigation.navigate("BirthPlace")}
      value={formatBirthTime(birthTime)}
    >
      <TimeWheelPicker onChange={setBirthTime} value={birthTime} />
    </PickerScreen>
  );
}
