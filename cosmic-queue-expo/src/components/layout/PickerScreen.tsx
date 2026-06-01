import { ReactNode } from "react";
import { Text, View } from "react-native";
import { useScreenStyles } from "../../styles/appStyles";
import { BottomAction } from "./BottomAction";
import { Screen } from "./Screen";

export function PickerScreen({
  children,
  disabled = false,
  label,
  onNext,
  value
}: {
  children: ReactNode;
  disabled?: boolean;
  label: string;
  onNext: () => void;
  value: string;
}) {
  const styles = useScreenStyles();

  return (
    <Screen>
      <View style={styles.pickerField}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <Text style={styles.fieldValue}>{value}</Text>
      </View>
      <View accessibilityLabel={`${label} CONTROLS`} style={styles.wheelDock}>
        {children}
      </View>
      <BottomAction disabled={disabled} label="CONTINUE" onPress={onNext} />
    </Screen>
  );
}
