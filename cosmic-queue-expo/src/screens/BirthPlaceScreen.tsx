import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { PickerScreen } from "../components/layout/PickerScreen";
import { PlaceSearchPicker } from "../components/PlaceSearchPicker";
import { formatPlace } from "../lib/astrology/format";
import type { RootStackParamList } from "../navigation/types";
import { useAstroMusic } from "../state/AstroMusicContext";

type BirthPlaceScreenProps = NativeStackScreenProps<RootStackParamList, "BirthPlace">;

export function BirthPlaceScreen({ navigation }: BirthPlaceScreenProps) {
  const { birthPlace, setBirthPlace } = useAstroMusic();

  return (
    <PickerScreen
      disabled={!birthPlace}
      label="BIRTH PLACE"
      onNext={() => navigation.navigate("Recap")}
      value={formatPlace(birthPlace?.label)}
    >
      <PlaceSearchPicker onChange={setBirthPlace} value={birthPlace} />
    </PickerScreen>
  );
}
