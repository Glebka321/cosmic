import type { BirthPlace } from "@/lib/astrology/types";

export async function searchBirthPlaces(query: string, signal?: AbortSignal) {
  const params = new URLSearchParams({ query });
  const response = await fetch(`/api/places?${params.toString()}`, { signal });

  if (!response.ok) {
    throw new Error("Place search failed");
  }

  const payload = (await response.json()) as { places?: BirthPlace[] };

  return payload.places ?? [];
}
