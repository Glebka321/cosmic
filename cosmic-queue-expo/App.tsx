import { StatusBar } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AstroMusicApp } from "./src/components/AstroMusicApp";
import { COLORS } from "./src/theme";

export default function App() {
  return (
    <SafeAreaProvider style={{ backgroundColor: COLORS.background, flex: 1 }}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <AstroMusicApp />
    </SafeAreaProvider>
  );
}
