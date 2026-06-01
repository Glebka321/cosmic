import type { AstroChart, WeekTheme } from "./types";

export type MoonInfo = {
  illumination: number;
  nextFullMoonLabel: string;
  phaseName: string;
};

const SYNODIC_MONTH_DAYS = 29.530588853;
const FULL_MOON_AGE_DAYS = SYNODIC_MONTH_DAYS / 2;
const NEW_MOON_REFERENCE_UTC = Date.UTC(2000, 0, 6, 18, 14);
const DATE_PARTS = {
  months: [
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
    "DECEMBER",
  ],
  shortMonths: [
    "JAN",
    "FEB",
    "MAR",
    "APR",
    "MAY",
    "JUN",
    "JUL",
    "AUG",
    "SEP",
    "OCT",
    "NOV",
    "DEC",
  ],
  weekdays: [
    "SUNDAY",
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
  ],
};

const DAILY_FEELINGS = {
  FIRE: [
    "the day may want movement before certainty. follow the cleanest signal, then let the rest catch up.",
    "energy can arrive in quick flashes. choose one direct action and give it the whole room.",
    "today may feel brighter when you keep the pace simple and honest.",
  ],
  EARTH: [
    "the day may ask for proof, rhythm, and a little patience. trust the thing that holds after the mood changes.",
    "your body may know the answer before the plan does. move toward what feels steady.",
    "today can feel best when beauty becomes practical and the practical thing becomes beautiful.",
  ],
  AIR: [
    "the day may move through conversation, timing, and small signals. let the idea breathe before naming it final.",
    "your attention may want open space. follow the thread that makes the room feel larger.",
    "today can feel lighter when you say the simple true thing first.",
  ],
  WATER: [
    "the day may feel more porous than usual. listen for the feeling underneath the fact.",
    "your intuition may be louder than the room. protect the quiet that helps you hear it.",
    "today can feel best when you let the mood become information, not instruction.",
  ],
};

export function getTodayLabel(date = new Date()) {
  return `${DATE_PARTS.weekdays[date.getDay()]}, ${DATE_PARTS.months[date.getMonth()]} ${date.getDate()}`;
}

export function getMoonInfo(date = new Date()): MoonInfo {
  const moonAge = getMoonAge(date);
  const illumination = Math.round(
    ((1 - Math.cos((2 * Math.PI * moonAge) / SYNODIC_MONTH_DAYS)) / 2) * 100,
  );
  const daysUntilFull =
    (FULL_MOON_AGE_DAYS - moonAge + SYNODIC_MONTH_DAYS) % SYNODIC_MONTH_DAYS;
  const nextFullMoon = new Date(date);
  nextFullMoon.setDate(date.getDate() + Math.round(daysUntilFull));

  return {
    illumination,
    nextFullMoonLabel: formatShortDate(nextFullMoon),
    phaseName: getMoonPhaseName(moonAge),
  };
}

export function getDailyBreakdown(
  chart: AstroChart,
  week: WeekTheme,
  date = new Date(),
) {
  const options = DAILY_FEELINGS[chart.element];
  const index =
    (date.getDate() +
      chart.sun.length +
      chart.moon.length +
      chart.rising.length) %
    options.length;

  return `${chart.sun.toLowerCase()} sun sets the tone: ${options[index]} the week theme is still ${week.energy.toLowerCase()}.`;
}

function getMoonAge(date: Date) {
  const daysSinceReference =
    (date.getTime() - NEW_MOON_REFERENCE_UTC) / 86400000;

  return (
    ((daysSinceReference % SYNODIC_MONTH_DAYS) + SYNODIC_MONTH_DAYS) %
    SYNODIC_MONTH_DAYS
  );
}

function getMoonPhaseName(moonAge: number) {
  if (moonAge < 1.84566) {
    return "NEW MOON";
  }

  if (moonAge < 5.53699) {
    return "WAXING CRESCENT";
  }

  if (moonAge < 9.22831) {
    return "FIRST QUARTER";
  }

  if (moonAge < 12.91963) {
    return "WAXING GIBBOUS";
  }

  if (moonAge < 16.61096) {
    return "FULL MOON";
  }

  if (moonAge < 20.30228) {
    return "WANING GIBBOUS";
  }

  if (moonAge < 23.99361) {
    return "LAST QUARTER";
  }

  if (moonAge < 27.68493) {
    return "WANING CRESCENT";
  }

  return "NEW MOON";
}

function formatShortDate(date: Date) {
  return `${DATE_PARTS.shortMonths[date.getMonth()]} ${date.getDate()}`;
}
