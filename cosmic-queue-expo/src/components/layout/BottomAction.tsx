import { Pressable, Text } from "react-native";
import { useScreenStyles } from "../../styles/appStyles";

export function BottomAction({
  disabled = false,
  inline = false,
  label,
  lowercase = false,
  onPress,
  variant = "plain"
}: {
  disabled?: boolean;
  inline?: boolean;
  label: string;
  lowercase?: boolean;
  onPress: () => void;
  variant?: "plain" | "solid";
}) {
  const styles = useScreenStyles();
  const isSolid = variant === "solid";

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.bottomAction,
        inline ? styles.inlineBottomAction : null,
        isSolid ? styles.solidBottomAction : null,
        disabled ? styles.disabled : null,
        pressed && !disabled ? styles.pressed : null
      ]}
    >
      <Text
        style={[
          styles.bottomActionText,
          isSolid ? styles.solidBottomActionText : null,
          lowercase ? styles.lowercaseText : null
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}
