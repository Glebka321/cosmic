import { NextResponse } from "next/server";
import type { BirthPlace } from "@/lib/astrology/types";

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

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query")?.trim();

  if (!query || query.length < 2) {
    return NextResponse.json({ places: [] });
  }

  const params = new URLSearchParams({
    name: query,
    count: "8",
    language: "en",
    format: "json"
  });

  try {
    const response = await fetch(`${OPEN_METEO_GEOCODING_URL}?${params.toString()}`, {
      next: {
        revalidate: 60 * 60 * 24
      }
    });

    if (!response.ok) {
      return NextResponse.json({ places: [] }, { status: 502 });
    }

    const payload = (await response.json()) as OpenMeteoResponse;
    return NextResponse.json({ places: normalizePlaces(payload.results ?? []) });
  } catch {
    return NextResponse.json({ places: [] }, { status: 502 });
  }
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
