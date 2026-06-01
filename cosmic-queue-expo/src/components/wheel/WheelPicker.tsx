import { useCallback, useMemo, useRef } from "react";
import {
  PanResponder,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle
} from "react-native";
import { COLORS, FONT_MAIN } from "../../theme";

export type WheelOption = {
  label: string;
  value: string;
};

type WheelColumnProps = {
  accessibilityLabel: string;
  loop?: boolean;
  onChange: (value: string) => void;
  options: WheelOption[];
  style?: StyleProp<ViewStyle>;
  value: string;
  variant?: "default" | "compact" | "place";
};

const VISIBLE_OFFSETS = [-3, -2, -1, 0, 1, 2, 3];
const DRAG_ROW_DISTANCE = 34;

export function WheelColumn({
  accessibilityLabel,
  loop = true,
  onChange,
  options,
  style,
  value,
  variant = "default"
}: WheelColumnProps) {
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value)
  );
  const dragY = useRef(0);
  const rowHeight = variant === "place" ? 46 : 44;
  const fontSize =
    variant === "compact" ? 30 : variant === "place" ? 32 : 36;
  const lineHeight = variant === "place" ? 40 : 42;

  const step = useCallback(
    (delta: number) => {
      const nextIndex = getNextIndex(selectedIndex, delta, options.length, loop);
      const nextOption = options[nextIndex];

      if (nextOption && nextOption.value !== value) {
        onChange(nextOption.value);
      }
    },
    [loop, onChange, options, selectedIndex, value]
  );

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_event, gesture) => Math.abs(gesture.dy) > 2,
        onStartShouldSetPanResponder: () => true,
        onPanResponderGrant: (_event, gesture) => {
          dragY.current = gesture.y0;
        },
        onPanResponderMove: (_event, gesture) => {
          const distance = gesture.moveY - dragY.current;

          if (Math.abs(distance) >= DRAG_ROW_DISTANCE) {
            step(distance > 0 ? -1 : 1);
            dragY.current = gesture.moveY;
          }
        }
      }),
    [step]
  );

  return (
    <View
      {...panResponder.panHandlers}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="adjustable"
      style={[styles.column, { height: rowHeight * VISIBLE_OFFSETS.length }, style]}
    >
      {VISIBLE_OFFSETS.map((offset) => {
        const option = getVisibleOption(options, selectedIndex, offset, loop);

        if (!option) {
          return <View key={offset} style={[styles.option, { height: rowHeight }]} />;
        }

        return (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: offset === 0 }}
            key={`${option.value}-${offset}`}
            onPress={() => onChange(option.value)}
            style={[styles.option, { height: rowHeight }]}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.optionText,
                getOffsetStyle(offset),
                {
                  fontSize,
                  lineHeight
                }
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function getVisibleOption(
  options: WheelOption[],
  selectedIndex: number,
  offset: number,
  loop: boolean
) {
  const nextIndex = selectedIndex + offset;

  if (loop) {
    return options[wrapIndex(nextIndex, options.length)];
  }

  return options[nextIndex];
}

function getNextIndex(index: number, delta: number, length: number, loop: boolean) {
  if (loop) {
    return wrapIndex(index + delta, length);
  }

  return Math.min(length - 1, Math.max(0, index + delta));
}

function wrapIndex(index: number, length: number) {
  return ((index % length) + length) % length;
}

function getOffsetStyle(offset: number) {
  const distance = Math.abs(offset);

  if (distance === 0) {
    return styles.optionSelected;
  }

  if (distance === 1) {
    return styles.optionNear;
  }

  if (distance === 2) {
    return styles.optionFar;
  }

  return styles.optionEdge;
}

const styles = StyleSheet.create({
  column: {
    justifyContent: "center",
    minWidth: 0,
    zIndex: 1
  },
  option: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 0,
    paddingHorizontal: 2,
    width: "100%"
  },
  optionText: {
    color: COLORS.foreground,
    fontFamily: FONT_MAIN,
    fontWeight: "500",
    letterSpacing: 0,
    textAlign: "center",
    width: "100%"
  },
  optionSelected: {
    color: COLORS.foreground,
    opacity: 1,
    transform: [{ scale: 1 }]
  },
  optionNear: {
    opacity: 0.43,
    transform: [{ scale: 0.92 }]
  },
  optionFar: {
    opacity: 0.2,
    transform: [{ scale: 0.82 }]
  },
  optionEdge: {
    opacity: 0.06,
    transform: [{ scale: 0.72 }]
  }
});
