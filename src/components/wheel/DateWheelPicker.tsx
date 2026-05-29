"use client";

import { useEffect, useMemo } from "react";
import { MONTHS, parseDateParts } from "@/lib/astrology/format";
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

  return (
    <div className="iosWheel dateWheel" aria-label="BIRTH DATE PICKER">
      <div className="wheelHighlight" aria-hidden="true" />
      <WheelColumn
        ariaLabel="MONTH"
        className="monthWheel"
        onChange={(nextMonth) => updateDate({ month: Number(nextMonth) })}
        options={monthOptions}
        value={String(selected.month)}
      />
      <WheelColumn
        ariaLabel="DAY"
        className="dayWheel"
        onChange={(nextDay) => updateDate({ day: Number(nextDay) })}
        options={dayOptions}
        value={String(selected.day)}
      />
      <WheelColumn
        ariaLabel="YEAR"
        className="yearWheel"
        loop={false}
        onChange={(nextYear) => updateDate({ year: Number(nextYear) })}
        options={yearOptions}
        value={String(selected.year)}
      />
    </div>
  );
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate();
}

function toDateValue(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
