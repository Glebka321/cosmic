import type { AstroChart, BirthProfile } from "./types";
import { parseDateParts, parseTimeParts } from "./format";
import {
  ELEMENT_BY_SIGN,
  formatChartLine,
  getSunSign,
  normalizeDegrees,
  signFromLongitude
} from "./zodiac";

export function calculateAstroChart(profile: BirthProfile): AstroChart {
  const { month, day } = parseDateParts(profile.birthDate);
  const utcDate = getApproximateUtcBirthDate(profile);
  const sun = getSunSign(month, day);
  const moon = calculateMoonSign(utcDate);
  const rising = calculateRisingSign(utcDate, profile);

  return {
    sun,
    moon,
    rising,
    element: ELEMENT_BY_SIGN[sun]
  };
}

export function getChartLine(chart: AstroChart) {
  return formatChartLine(chart.sun, chart.moon, chart.rising);
}

function getApproximateUtcBirthDate(profile: BirthProfile) {
  const { year, month, day } = parseDateParts(profile.birthDate);
  const { hour, minute } = parseTimeParts(profile.birthTime);
  const localMilliseconds = Date.UTC(year, month - 1, day, hour, minute);
  const utcOffset = profile.place.timeZone
    ? getUtcOffsetForLocalTime(profile.place.timeZone, localMilliseconds)
    : profile.place.utcOffset;
  const utcMilliseconds = localMilliseconds - utcOffset * 60 * 60 * 1000;

  return new Date(utcMilliseconds);
}

function getUtcOffsetForLocalTime(timeZone: string, localMilliseconds: number) {
  try {
    let utcMilliseconds = localMilliseconds;

    for (let iteration = 0; iteration < 2; iteration += 1) {
      const offset = getUtcOffsetAtInstant(timeZone, new Date(utcMilliseconds));
      utcMilliseconds = localMilliseconds - offset * 60 * 60 * 1000;
    }

    return getUtcOffsetAtInstant(timeZone, new Date(utcMilliseconds));
  } catch {
    return 0;
  }
}

function getUtcOffsetAtInstant(timeZone: string, date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const timeZoneMilliseconds = Date.UTC(
    Number(values.year),
    Number(values.month) - 1,
    Number(values.day),
    Number(values.hour),
    Number(values.minute)
  );

  return (timeZoneMilliseconds - date.getTime()) / (60 * 60 * 1000);
}

function calculateMoonSign(date: Date) {
  const d = julianDay(date) - 2451545;
  const lunarMeanLongitude = normalizeDegrees(218.316 + 13.176396 * d);
  const lunarAnomaly = radians(134.963 + 13.064993 * d);
  const solarAnomaly = radians(357.529 + 0.98560028 * d);
  const meanElongation = radians(297.85 + 12.190749 * d);

  const moonLongitude =
    lunarMeanLongitude +
    6.289 * Math.sin(lunarAnomaly) +
    1.274 * Math.sin(2 * meanElongation - lunarAnomaly) +
    0.658 * Math.sin(2 * meanElongation) +
    0.214 * Math.sin(2 * lunarAnomaly) -
    0.186 * Math.sin(solarAnomaly);

  return signFromLongitude(moonLongitude);
}

function calculateRisingSign(date: Date, profile: BirthProfile) {
  const jd = julianDay(date);
  const centuries = (jd - 2451545) / 36525;
  const greenwichSiderealTime = normalizeDegrees(
    280.46061837 +
      360.98564736629 * (jd - 2451545) +
      0.000387933 * centuries ** 2 -
      centuries ** 3 / 38710000
  );
  const localSiderealTime = radians(greenwichSiderealTime + profile.place.longitude);
  const latitude = radians(profile.place.latitude);
  const obliquity = radians(23.439291);

  const ascendant = degrees(
    Math.atan2(
      -Math.cos(localSiderealTime),
      Math.sin(localSiderealTime) * Math.cos(obliquity) +
        Math.tan(latitude) * Math.sin(obliquity)
    )
  );

  return signFromLongitude(ascendant);
}

function julianDay(date: Date) {
  return date.getTime() / 86400000 + 2440587.5;
}

function radians(degreesValue: number) {
  return (normalizeDegrees(degreesValue) * Math.PI) / 180;
}

function degrees(radiansValue: number) {
  return (radiansValue * 180) / Math.PI;
}
