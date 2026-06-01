import { useEffect, useMemo } from "react";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Platform, StyleSheet, View } from "react-native";
import { MONTHS, parseDateParts } from "../../lib/astrology/format";
import { COLORS } from "../../theme";
import { WheelColumn, type WheelOption } from "./WheelPicker";

type DateWheelPickerProps = {
  onChange: (value: string) => void;
  value: string;
};

const FIRST_YEAR = 1900;

export function DateWheelPicker({ onChange, value }: DateWheelPickerProps) {
  const currentYear = new Date().getFullYear();
  const selected = value ? parseDateParts(value) : { year: 1998, month: 10, day: 25 };
  const maxDay = getDaysInMonth(selected.year, selected.month);

  useEffect(() => {
    if (selected.day > maxDay) {
      onChange(toDateValue(selected.year, selected.month, maxDay));
    }
  }, [maxDay, onChange, selected.day, selected.month, selected.year]);

  const monthOptions = useMemo(
    () =>
      MONTHS.map((month, index) => ({
        label: month,
        value: String(index + 1)
      })),
    []
  );

  const dayOptions = useMemo(
    () =>
      Array.from({ length: maxDay }, (_, index) => ({
        label: String(index + 1),
        value: String(index + 1)
      })),
    [maxDay]
  );

  const yearOptions = useMemo<WheelOption[]>(
    () =>
      Array.from({ length: currentYear - FIRST_YEAR + 1 }, (_, index) => {
        const year = currentYear - index;

        return {
          label: String(year),
          value: String(year)
        };
      }),
    [currentYear]
  );

  function updateDate(next: Partial<typeof selected>) {
    const year = next.year ?? selected.year;
    const month = next.month ?? selected.month;
    const day = Math.min(next.day ?? selected.day, getDaysInMonth(year, month));

    onChange(toDateValue(year, month, day));
  }

  if (Platform.OS === "ios") {
    return (
      <View accessibilityLabel="BIRTH DATE PICKER" style={styles.nativePickerDock}>
        <DateTimePicker
          display="spinner"
          maximumDate={new Date(currentYear, 11, 31)}
          minimumDate={new Date(FIRST_YEAR, 0, 1)}
          mode="date"
          onChange={(_event, nextDate) => {
            if (nextDate) {
              onChange(
                toDateValue(nextDate.getFullYear(), nextDate.getMonth() + 1, nextDate.getDate())
              );
            }
          }}
          style={styles.nativePicker}
          textColor={COLORS.foreground}
          value={new Date(selected.year, selected.month - 1, selected.day)}
        />
      </View>
    );
  }

  return (
    <View accessibilityLabel="BIRTH DATE PICKER" style={styles.iosWheel}>
      <View style={styles.wheelHighlight} />
      <WheelColumn
        accessibilityLabel="MONTH"
        onChange={(nextMonth) => updateDate({ month: Number(nextMonth) })}
        options={monthOptions}
        style={styles.monthColumn}
        value={String(selected.month)}
        variant="compact"
      />
      <WheelColumn
        accessibilityLabel="DAY"
        onChange={(nextDay) => updateDate({ day: Number(nextDay) })}
        options={dayOptions}
        style={styles.dayColumn}
        value={String(selected.day)}
      />
      <WheelColumn
        accessibilityLabel="YEAR"
        loop={false}
        onChange={(nextYear) => updateDate({ year: Number(nextYear) })}
        options={yearOptions}
        style={styles.yearColumn}
        value={String(selected.year)}
        variant="compact"
      />
    </View>
  );
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate();
}

function toDateValue(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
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
  monthColumn: {
    flex: 1.2
  },
  dayColumn: {
    flex: 0.55,
    minWidth: 64
  },
  yearColumn: {
    flex: 0.75,
    minWidth: 92
  }
});
