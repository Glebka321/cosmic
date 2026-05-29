"use client";

import { parseTimeParts } from "@/lib/astrology/format";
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

  return (
    <div className="iosWheel timeWheel" aria-label="BIRTH TIME PICKER">
      <div className="wheelHighlight" aria-hidden="true" />
      <WheelColumn
        ariaLabel="HOUR"
        onChange={(nextHour) => updateTime({ hour12: Number(nextHour) })}
        options={HOUR_OPTIONS}
        value={String(hour12)}
      />
      <WheelColumn
        ariaLabel="MINUTE"
        onChange={(nextMinute) => updateTime({ minute: Number(nextMinute) })}
        options={MINUTE_OPTIONS}
        value={String(selected.minute)}
      />
      <WheelColumn
        ariaLabel="PERIOD"
        loop={false}
        onChange={(nextPeriod) => updateTime({ period: nextPeriod })}
        options={PERIOD_OPTIONS}
        value={period}
      />
    </div>
  );
}
