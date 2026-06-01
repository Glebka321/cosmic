import type { BirthPlace } from "../astrology/types";

type OpenMeteoPlace = {
  id: number;
  name?: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
  timezone?: string;
};

type OpenMeteoResponse = {
  results?: OpenMeteoPlace[];
};

const OPEN_METEO_GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";

export async function searchBirthPlaces(query: string, signal?: AbortSignal) {
  const params = [
    `name=${encodeURIComponent(query)}`,
    "count=8",
    "language=en",
    "format=json"
  ].join("&");
  const response = await fetch(`${OPEN_METEO_GEOCODING_URL}?${params}`, { signal });

  if (!response.ok) {
    throw new Error("Place search failed");
  }

  const payload = (await response.json()) as OpenMeteoResponse;

  return normalizePlaces(payload.results ?? []);
}

function normalizePlaces(results: OpenMeteoPlace[]): BirthPlace[] {
  const seen = new Set<string>();
  const places: BirthPlace[] = [];

  for (const result of results) {
    const label = formatPlaceLabel(result);

    if (
      !Number.isFinite(result.latitude) ||
      !Number.isFinite(result.longitude) ||
      !label ||
      seen.has(label)
    ) {
      continue;
    }

    seen.add(label);
    places.push({
      id: `open-meteo-${result.id}`,
      label,
      latitude: result.latitude,
      longitude: result.longitude,
      timeZone: result.timezone,
      utcOffset: estimateUtcOffset(result.longitude)
    });
  }

  return places;
}

function formatPlaceLabel(result: OpenMeteoPlace) {
  const parts = [result.name, result.admin1, result.country].filter(Boolean);

  return [...new Set(parts)].join(", ");
}

function estimateUtcOffset(longitude: number) {
  return Math.max(-12, Math.min(14, Math.round(longitude / 15)));
}
