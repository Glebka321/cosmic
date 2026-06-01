export const ZODIAC_SIGNS = [
  "ARIES",
  "TAURUS",
  "GEMINI",
  "CANCER",
  "LEO",
  "VIRGO",
  "LIBRA",
  "SCORPIO",
  "SAGITTARIUS",
  "CAPRICORN",
  "AQUARIUS",
  "PISCES"
] as const;

export type ZodiacSign = (typeof ZODIAC_SIGNS)[number];

export type ZodiacElement = "FIRE" | "EARTH" | "AIR" | "WATER";

export type BirthPlace = {
  id: string;
  label: string;
  latitude: number;
  longitude: number;
  timeZone?: string;
  utcOffset: number;
};

export type BirthProfile = {
  birthDate: string;
  birthTime: string;
  place: BirthPlace;
};

export type AstroChart = {
  sun: ZodiacSign;
  moon: ZodiacSign;
  rising: ZodiacSign;
  element: ZodiacElement;
};

export type WeekTheme = {
  startISO: string;
  endISO: string;
  rangeLabel: string;
  title: string;
  energy: string;
  chartLine: string;
};
