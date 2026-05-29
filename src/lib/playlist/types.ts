import type { AstroChart, BirthPlace, WeekTheme } from "@/lib/astrology/types";

export type PlaylistSong = {
  title: string;
  artist: string;
  reason: string;
};

export type GeneratePlaylistRequest = {
  birthDate: string;
  birthTime: string;
  place: BirthPlace;
  chart: AstroChart;
  week: WeekTheme;
};

export type GeneratePlaylistResponse = {
  source: "huggingface" | "fallback";
  model?: string;
  theme: string;
  playlist: PlaylistSong[];
  error?: string;
};
