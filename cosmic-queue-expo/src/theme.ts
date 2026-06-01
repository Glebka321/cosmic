import { Platform } from "react-native";

export const COLORS = {
  background: "#ffffff",
  foreground: "#000000",
  highlight: "#f1f1f1",
  muted: "#8f8f8f",
  placeholder: "#cfcfcf",
  red: "#EE220C",
};

export const FONT_MAIN =
  Platform.select({
    ios: "Futura",
    android: "sans-serif",
    default: "Futura",
  }) ?? "sans-serif";

export function contentWidth(width: number, maxWidth = 520) {
  return Math.min(width, maxWidth);
}
