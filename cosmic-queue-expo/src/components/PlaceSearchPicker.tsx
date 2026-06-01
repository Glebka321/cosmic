import { useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { searchBirthPlaces } from "../lib/api/places";
import type { BirthPlace } from "../lib/astrology/types";
import { COLORS, FONT_MAIN } from "../theme";

type PlaceSearchPickerProps = {
  onChange: (value: BirthPlace | null) => void;
  value: BirthPlace | null;
};

export function PlaceSearchPicker({ onChange, value }: PlaceSearchPickerProps) {
  const [query, setQuery] = useState(value?.label ?? "");
  const [places, setPlaces] = useState<BirthPlace[]>([]);
  const [status, setStatus] = useState<"idle" | "searching" | "error">("idle");
  const statusLabel = getStatusLabel(query, places, status);

  useEffect(() => {
    const normalizedQuery = query.trim();

    if (normalizedQuery.length < 2) {
      setPlaces([]);
      setStatus("idle");
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(async () => {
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
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  return (
    <View style={styles.placeSearch}>
      <TextInput
        accessibilityLabel="SEARCH BIRTH PLACE"
        autoCapitalize="characters"
        autoCorrect={false}
        onChangeText={(text) => {
          setQuery(text);
          onChange(null);
        }}
        placeholder="SEARCH CITY"
        placeholderTextColor={COLORS.placeholder}
        returnKeyType="search"
        style={styles.input}
        value={query}
      />
      <ScrollView
        accessibilityLabel="BIRTH PLACE RESULTS"
        keyboardShouldPersistTaps="handled"
        style={styles.results}
      >
        {places.map((place) => (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: place.id === value?.id }}
            key={place.id}
            onPress={() => {
              onChange(place);
              setQuery(place.label);
            }}
            style={styles.resultButton}
          >
            <Text
              style={[
                styles.resultText,
                {
                  color: place.id === value?.id ? COLORS.foreground : COLORS.muted
                }
              ]}
            >
              {place.label.toUpperCase()}
            </Text>
          </Pressable>
        ))}
        {statusLabel ? (
          <Text style={styles.resultText}>{statusLabel}</Text>
        ) : null}
      </ScrollView>
    </View>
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

const styles = StyleSheet.create({
  placeSearch: {
    rowGap: 20,
    width: "100%"
  },
  input: {
    backgroundColor: "transparent",
    borderBottomColor: COLORS.foreground,
    borderBottomWidth: 2,
    color: COLORS.foreground,
    fontFamily: FONT_MAIN,
    fontSize: 26,
    fontWeight: "400",
    letterSpacing: 0,
    lineHeight: 34,
    minHeight: 56,
    padding: 0,
    textTransform: "uppercase"
  },
  results: {
    maxHeight: 212
  },
  resultButton: {
    marginBottom: 14
  },
  resultText: {
    color: COLORS.muted,
    fontFamily: FONT_MAIN,
    fontSize: 20,
    fontWeight: "400",
    letterSpacing: 0,
    lineHeight: 27,
    margin: 0,
    padding: 0,
    textAlign: "left"
  }
});
