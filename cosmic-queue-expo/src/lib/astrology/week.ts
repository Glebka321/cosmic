import type { AstroChart, WeekTheme, ZodiacElement } from "./types";
import { getChartLine } from "./calculations";
import { toISODate } from "./format";
import { signIndex } from "./zodiac";

const THEME_BANK: Record<ZodiacElement, Array<{ title: string; energy: string }>> = {
  FIRE: [
    {
      title: "BRIGHT STARTS, CLEAN RISKS",
      energy: "MOVE FIRST WHERE THE SIGNAL IS CLEAR"
    },
    {
      title: "MOMENTUM WITHOUT NOISE",
      energy: "LET THE WEEK REWARD DIRECTNESS"
    },
    {
      title: "HEAT WITH A STEADY HAND",
      energy: "CHOOSE THE SPARK THAT CAN LAST"
    }
  ],
  EARTH: [
    {
      title: "QUIET STRUCTURE, REAL PAYOFF",
      energy: "BUILD THE THING THAT WILL HOLD"
    },
    {
      title: "SIMPLE RHYTHMS, DEEP RESULTS",
      energy: "TRUST WHAT REPEATS WELL"
    },
    {
      title: "GROUND FIRST, THEN EXPAND",
      energy: "MAKE BEAUTY USEFUL"
    }
  ],
  AIR: [
    {
      title: "CLEAR SIGNALS, OPEN ROADS",
      energy: "FOLLOW THE CONVERSATION THAT OPENS SPACE"
    },
    {
      title: "LIGHTNESS WITH A POINT",
      energy: "LET IDEAS MOVE BEFORE THEY HARDEN"
    },
    {
      title: "NEW WORDS, NEW WEATHER",
      energy: "NAME WHAT IS CHANGING"
    }
  ],
  WATER: [
    {
      title: "SOFT RESET, DEEP CURRENT",
      energy: "LISTEN FOR THE FEELING UNDER THE FACT"
    },
    {
      title: "TENDER FOCUS, STRONG BOUNDARIES",
      energy: "PROTECT WHAT RESTORES YOU"
    },
    {
      title: "MOOD AS COMPASS",
      energy: "LET INTUITION CHOOSE THE TEMPO"
    }
  ]
};

const SHORT_MONTHS = [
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
  "DEC"
];

export function getCurrentWeekTheme(chart: AstroChart, now = new Date()): WeekTheme {
  const { start, end } = getWeekRange(now);
  const themeOptions = THEME_BANK[chart.element];
  const themeIndex =
    (getISOWeek(start) + signIndex(chart.sun) + signIndex(chart.moon) + signIndex(chart.rising)) %
    themeOptions.length;
  const theme = themeOptions[themeIndex];

  return {
    startISO: toISODate(start),
    endISO: toISODate(end),
    rangeLabel: `${formatShortDate(start)} - ${formatShortDate(end)}`,
    title: theme.title,
    energy: theme.energy,
    chartLine: getChartLine(chart)
  };
}

function getWeekRange(date: Date) {
  const start = new Date(date);
  const day = start.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() + diff);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);

  return { start, end };
}

function formatShortDate(date: Date) {
  return `${SHORT_MONTHS[date.getMonth()]} ${date.getDate()}`;
}

function getISOWeek(date: Date) {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNumber = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNumber);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));

  return Math.ceil(((target.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}
