export const MONTHS = [
  "JANUARY",
  "FEBRUARY",
  "MARCH",
  "APRIL",
  "MAY",
  "JUNE",
  "JULY",
  "AUGUST",
  "SEPTEMBER",
  "OCTOBER",
  "NOVEMBER",
  "DECEMBER"
];

export function parseDateParts(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return { year, month, day };
}

export function parseTimeParts(value: string) {
  const [hour, minute] = value.split(":").map(Number);
  return { hour, minute };
}

export function formatBirthDate(value: string) {
  if (!value) {
    return "SELECT DATE";
  }

  const { year, month, day } = parseDateParts(value);
  return `${MONTHS[month - 1]} ${day}${ordinalSuffix(day).toUpperCase()}\n${year}`;
}

export function formatRecapBirthDate(value: string) {
  if (!value) {
    return "SELECT DATE";
  }

  const { year, month, day } = parseDateParts(value);
  return `${MONTHS[month - 1]} ${day}${ordinalSuffix(day)},\n${year}`;
}

export function formatBirthTime(value: string) {
  if (!value) {
    return "SELECT TIME";
  }

  const { hour, minute } = parseTimeParts(value);
  const period = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;

  return `${hour12}:${String(minute).padStart(2, "0")} ${period}`;
}

export function formatPlace(value?: string) {
  return value ? value.toUpperCase() : "SELECT PLACE";
}

export function toISODate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function ordinalSuffix(day: number) {
  const remainder = day % 100;

  if (remainder >= 11 && remainder <= 13) {
    return "th";
  }

  switch (day % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
}
