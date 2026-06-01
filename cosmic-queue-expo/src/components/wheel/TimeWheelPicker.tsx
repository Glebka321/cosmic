import DateTimePicker from "@react-native-community/datetimepicker";
import { Platform, StyleSheet, View } from "react-native";
import { parseTimeParts } from "../../lib/astrology/format";
import { COLORS } from "../../theme";
import { WheelColumn } from "./WheelPicker";

type TimeWheelPickerProps = {
  onChange: (value: string) => void;
  value: string;
};

const HOUR_OPTIONS = Array.from({ length: 12 }, (_, index) => ({
  label: String(index + 1),
  value: String(index + 1)
}));

const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, index) => ({
  label: String(index).padStart(2, "0"),
  value: String(index)
}));

const PERIOD_OPTIONS = [
  { label: "AM", value: "AM" },
  { label: "PM", value: "PM" }
];

export function TimeWheelPicker({ onChange, value }: TimeWheelPickerProps) {
  const selected = value ? parseTimeParts(value) : { hour: 7, minute: 31 };
  const period = selected.hour >= 12 ? "PM" : "AM";
  const hour12 = selected.hour % 12 || 12;

  function updateTime(next: { hour12?: number; minute?: number; period?: string }) {
    const nextPeriod = next.period ?? period;
    const nextHour12 = next.hour12 ?? hour12;
    const nextMinute = next.minute ?? selected.minute;
    const hour24 =
      nextPeriod === "AM" ? nextHour12 % 12 : nextHour12 === 12 ? 12 : nextHour12 + 12;

    onChange(`${String(hour24).padStart(2, "0")}:${String(nextMinute).padStart(2, "0")}`);
  }

  if (Platform.OS === "ios") {
    return (
      <View accessibilityLabel="BIRTH TIME PICKER" style={styles.nativePickerDock}>
        <DateTimePicker
          display="spinner"
          mode="time"
          onChange={(_event, nextDate) => {
            if (nextDate) {
              onChange(
                `${String(nextDate.getHours()).padStart(2, "0")}:${String(
                  nextDate.getMinutes()
                ).padStart(2, "0")}`
              );
            }
          }}
          style={styles.nativePicker}
          textColor={COLORS.foreground}
          value={new Date(2000, 0, 1, selected.hour, selected.minute)}
        />
      </View>
    );
  }

  return (
    <View accessibilityLabel="BIRTH TIME PICKER" style={styles.iosWheel}>
      <View style={styles.wheelHighlight} />
      <WheelColumn
        accessibilityLabel="HOUR"
        onChange={(nextHour) => updateTime({ hour12: Number(nextHour) })}
        options={HOUR_OPTIONS}
        style={styles.hourColumn}
        value={String(hour12)}
      />
      <WheelColumn
        accessibilityLabel="MINUTE"
        onChange={(nextMinute) => updateTime({ minute: Number(nextMinute) })}
        options={MINUTE_OPTIONS}
        style={styles.minuteColumn}
        value={String(selected.minute)}
      />
      <WheelColumn
        accessibilityLabel="PERIOD"
        loop={false}
        onChange={(nextPeriod) => updateTime({ period: nextPeriod })}
        options={PERIOD_OPTIONS}
        style={styles.periodColumn}
        value={period}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  nativePickerDock: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 260,
    width: "100%"
  },
  nativePicker: {
    height: 260,
    width: "100%"
  },
  iosWheel: {
    columnGap: 12,
    flexDirection: "row",
    minHeight: 260,
    overflow: "hidden",
    paddingVertical: 12,
    position: "relative",
    width: "100%"
  },
  wheelHighlight: {
    backgroundColor: COLORS.highlight,
    borderRadius: 18,
    height: 72,
    left: 0,
    position: "absolute",
    right: 0,
    top: "50%",
    transform: [{ translateY: -36 }]
  },
  hourColumn: {
    flex: 1.2
  },
  minuteColumn: {
    flex: 0.55,
    minWidth: 64
  },
  periodColumn: {
    flex: 0.75,
    minWidth: 92
  }
});
