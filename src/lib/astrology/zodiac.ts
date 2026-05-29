import { ZODIAC_SIGNS, type ZodiacElement, type ZodiacSign } from "./types";

export const ELEMENT_BY_SIGN: Record<ZodiacSign, ZodiacElement> = {
  ARIES: "FIRE",
  TAURUS: "EARTH",
  GEMINI: "AIR",
  CANCER: "WATER",
  LEO: "FIRE",
  VIRGO: "EARTH",
  LIBRA: "AIR",
  SCORPIO: "WATER",
  SAGITTARIUS: "FIRE",
  CAPRICORN: "EARTH",
  AQUARIUS: "AIR",
  PISCES: "WATER"
};

const SUN_SIGN_BOUNDARIES = [
  { sign: "CAPRICORN", month: 1, day: 19 },
  { sign: "AQUARIUS", month: 2, day: 18 },
  { sign: "PISCES", month: 3, day: 20 },
  { sign: "ARIES", month: 4, day: 19 },
  { sign: "TAURUS", month: 5, day: 20 },
  { sign: "GEMINI", month: 6, day: 20 },
  { sign: "CANCER", month: 7, day: 22 },
  { sign: "LEO", month: 8, day: 22 },
  { sign: "VIRGO", month: 9, day: 22 },
  { sign: "LIBRA", month: 10, day: 22 },
  { sign: "SCORPIO", month: 11, day: 21 },
  { sign: "SAGITTARIUS", month: 12, day: 21 },
  { sign: "CAPRICORN", month: 12, day: 31 }
] satisfies Array<{ sign: ZodiacSign; month: number; day: number }>;

export function getSunSign(month: number, day: number): ZodiacSign {
  const boundary = SUN_SIGN_BOUNDARIES.find(
    (entry) => month < entry.month || (month === entry.month && day <= entry.day)
  );

  return boundary?.sign ?? "CAPRICORN";
}

export function normalizeDegrees(degrees: number) {
  return ((degrees % 360) + 360) % 360;
}

export function signFromLongitude(degrees: number): ZodiacSign {
  return ZODIAC_SIGNS[Math.floor(normalizeDegrees(degrees) / 30)];
}

export function signIndex(sign: ZodiacSign) {
  return ZODIAC_SIGNS.indexOf(sign);
}

export function formatChartLine(sun: ZodiacSign, moon: ZodiacSign, rising: ZodiacSign) {
  return `${sun} SUN / ${moon} MOON / ${rising} RISING`;
}
