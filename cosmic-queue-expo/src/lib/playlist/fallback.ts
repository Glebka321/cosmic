import type { GeneratePlaylistRequest, GeneratePlaylistResponse, PlaylistSong } from "./types";

const SONG_POOL = [
  { title: "Dreams", artist: "Fleetwood Mac" },
  { title: "Sweet Disposition", artist: "The Temper Trap" },
  { title: "Space Song", artist: "Beach House" },
  { title: "Midnight City", artist: "M83" },
  { title: "Golden Hour", artist: "Kacey Musgraves" },
  { title: "Pink + White", artist: "Frank Ocean" },
  { title: "Genesis", artist: "Grimes" },
  { title: "A Sky Full Of Stars", artist: "Coldplay" },
  { title: "Cosmic Love", artist: "Florence + The Machine" },
  { title: "Solar Power", artist: "Lorde" },
  { title: "Moon Song", artist: "Phoebe Bridgers" },
  { title: "Starboy", artist: "The Weeknd" },
  { title: "Virgo's Groove", artist: "Beyonce" },
  { title: "Supercut", artist: "Lorde" },
  { title: "Instant Crush", artist: "Daft Punk" },
  { title: "Electric Feel", artist: "MGMT" },
  { title: "Harvest Moon", artist: "Neil Young" },
  { title: "Good Days", artist: "SZA" },
  { title: "Saturn", artist: "SZA" },
  { title: "Redbone", artist: "Childish Gambino" },
  { title: "Everything In Its Right Place", artist: "Radiohead" },
  { title: "Northern Sky", artist: "Nick Drake" },
  { title: "Sweet Thing", artist: "Van Morrison" },
  { title: "The Less I Know The Better", artist: "Tame Impala" },
  { title: "Nights", artist: "Frank Ocean" },
  { title: "Oblivion", artist: "Grimes" },
  { title: "Mystery Of Love", artist: "Sufjan Stevens" },
  { title: "All Night", artist: "Beyonce" },
  { title: "Time To Pretend", artist: "MGMT" },
  { title: "Blue Light", artist: "Mazzy Star" },
  { title: "Underwater", artist: "Rufus Du Sol" },
  { title: "Dreams Tonite", artist: "Alvvays" },
  { title: "Real Love Baby", artist: "Father John Misty" },
  { title: "After The Storm", artist: "Kali Uchis" },
  { title: "Walking On A Dream", artist: "Empire Of The Sun" },
  { title: "Fade Into You", artist: "Mazzy Star" }
];

export function createFallbackPlaylist(request: GeneratePlaylistRequest): GeneratePlaylistResponse {
  const seed = createSeed(
    `${request.birthDate}-${request.birthTime}-${request.place.id}-${request.chart.sun}-${request.week.startISO}`
  );
  const ordered = deterministicShuffle(SONG_POOL, seed);
  const playlist: PlaylistSong[] = ordered.slice(0, 18).map((song, index) => ({
    ...song,
    reason: fallbackReason(index, request)
  }));

  return {
    source: "fallback",
    theme: request.week.title,
    playlist
  };
}

function fallbackReason(index: number, request: GeneratePlaylistRequest) {
  const reasons = [
    `MATCHES THE ${request.chart.sun} SUN NEED FOR MOMENTUM`,
    `SOFTENS THE ${request.chart.moon} MOON INTO THE WEEK`,
    `OPENS WITH ${request.chart.rising} RISING ENERGY`,
    `HOLDS THE THEME: ${request.week.energy}`,
    "KEEPS THE PLAYLIST MOVING WITHOUT BREAKING THE MOOD",
    "GIVES THE WEEK A CLEAN SECOND WIND"
  ];

  return reasons[index % reasons.length];
}

function deterministicShuffle<T>(items: T[], seed: number) {
  const copy = [...items];
  let state = seed;

  for (let index = copy.length - 1; index > 0; index -= 1) {
    state = (state * 1664525 + 1013904223) % 4294967296;
    const swapIndex = state % (index + 1);
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }

  return copy;
}

function createSeed(value: string) {
  return value.split("").reduce((hash, char) => {
    return (hash * 31 + char.charCodeAt(0)) >>> 0;
  }, 2166136261);
}
