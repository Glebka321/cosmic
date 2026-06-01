import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { PickerScreen } from "../components/layout/PickerScreen";
import { DateWheelPicker } from "../components/wheel/DateWheelPicker";
import { formatBirthDate } from "../lib/astrology/format";
import type { RootStackParamList } from "../navigation/types";
import { useAstroMusic } from "../state/AstroMusicContext";

type BirthDateScreenProps = NativeStackScreenProps<RootStackParamList, "BirthDate">;

export function BirthDateScreen({ navigation }: BirthDateScreenProps) {
  const { birthDate, setBirthDate } = useAstroMusic();

  return (
    <PickerScreen
      label="BIRTH DATE"
      onNext={() => navigation.navigate("BirthTime")}
      value={formatBirthDate(birthDate)}
    >
      <DateWheelPicker onChange={setBirthDate} value={birthDate} />
    </PickerScreen>
  );
}
