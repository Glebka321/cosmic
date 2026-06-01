import { ReactNode } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useScreenStyles } from "../../styles/appStyles";

export function Screen({ children }: { children?: ReactNode }) {
  const styles = useScreenStyles();

  return (
    <SafeAreaView style={styles.screenOuter}>
      <View style={styles.screen}>{children}</View>
    </SafeAreaView>
  );
}
