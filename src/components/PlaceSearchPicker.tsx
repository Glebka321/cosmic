"use client";

import { useEffect, useState } from "react";
import { searchBirthPlaces } from "@/lib/api/places";
import type { BirthPlace } from "@/lib/astrology/types";

type PlaceSearchPickerProps = {
  onChange: (value: BirthPlace | null) => void;
  value: BirthPlace | null;
};

export function PlaceSearchPicker({ onChange, value }: PlaceSearchPickerProps) {
  const [query, setQuery] = useState(value?.label ?? "");
  const [places, setPlaces] = useState<BirthPlace[]>([]);
  const [status, setStatus] = useState<"idle" | "searching" | "error">("idle");

  useEffect(() => {
    const normalizedQuery = query.trim();

    if (normalizedQuery.length < 2) {
      setPlaces([]);
      setStatus("idle");
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setStatus("searching");

      try {
        const results = await searchBirthPlaces(normalizedQuery, controller.signal);
        setPlaces(results);
        setStatus("idle");
      } catch (error) {
        if (!controller.signal.aborted) {
          console.warn(error);
          setPlaces([]);
          setStatus("error");
        }
      }
    }, 250);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  return (
    <div className="placeSearch">
      <input
        aria-label="SEARCH BIRTH PLACE"
        className="placeSearchInput"
        onChange={(event) => {
          setQuery(event.target.value);
          onChange(null);
        }}
        placeholder="SEARCH CITY"
        type="search"
        value={query}
      />
      <div className="placeResults" role="listbox" aria-label="BIRTH PLACE RESULTS">
        {places.map((place) => (
          <button
            aria-selected={place.id === value?.id}
            className="placeResult"
            key={place.id}
            onClick={() => {
              onChange(place);
              setQuery(place.label);
            }}
            role="option"
            type="button"
          >
            {place.label.toUpperCase()}
          </button>
        ))}
        {getStatusLabel(query, places, status) ? (
          <p className="placeNoResults">{getStatusLabel(query, places, status)}</p>
        ) : null}
      </div>
    </div>
  );
}

function getStatusLabel(
  query: string,
  places: BirthPlace[],
  status: "idle" | "searching" | "error"
) {
  if (query.trim().length < 2) {
    return "TYPE A CITY";
  }

  if (status === "searching") {
    return "SEARCHING";
  }

  if (status === "error") {
    return "SEARCH UNAVAILABLE";
  }

  if (places.length === 0) {
    return "NO MATCHES";
  }

  return "";
}
