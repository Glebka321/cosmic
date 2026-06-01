import * as Linking from "expo-linking";
import { requireOptionalNativeModule } from "expo-modules-core";
import { Platform } from "react-native";
import type { WeekTheme } from "../astrology/types";
import type { GeneratePlaylistResponse, PlaylistSong } from "../playlist/types";

type NativeMusicKitModule = {
  createPlaylist?: (request: {
    appName: string;
    description: string;
    name: string;
    songs: PlaylistSong[];
  }) => Promise<{ url?: string }>;
};

type AppleMusicSearchResponse = {
  results?: {
    songs?: {
      data?: Array<{
        id: string;
        type: "songs";
      }>;
    };
  };
};

type AppleMusicCreatePlaylistResponse = {
  data?: Array<{
    attributes?: {
      playParams?: {
        id?: string;
      };
    };
    id?: string;
  }>;
};

const MUSIC_KIT_MODULE_NAME = "CosmicQueueMusicKit";
const APPLE_MUSIC_API_URL = "https://api.music.apple.com/v1";
const DEFAULT_STOREFRONT = "us";
const nativeMusicKit =
  Platform.OS === "ios" ? requireOptionalNativeModule<NativeMusicKitModule>(MUSIC_KIT_MODULE_NAME) : null;

export type AppleMusicExportResult = {
  message: string;
  openedUrl?: string;
  status: "created" | "opened-search" | "needs-musickit";
};

export async function createOrOpenAppleMusicPlaylist(
  playlist: GeneratePlaylistResponse,
  week: WeekTheme
): Promise<AppleMusicExportResult> {
  const playlistName = getAppleMusicPlaylistName(week);
  const description = `Cosmic Queue for ${week.rangeLabel}`;
  if (Platform.OS === "ios" && nativeMusicKit?.createPlaylist) {
    const created = await nativeMusicKit.createPlaylist({
      appName: "Cosmic Queue",
      description,
      name: playlistName,
      songs: playlist.playlist
    });

    if (created.url) {
      await Linking.openURL(created.url);
    }

    return {
      message: "created in apple music",
      openedUrl: created.url,
      status: "created"
    };
  }

  const developerToken = getPublicEnv("EXPO_PUBLIC_APPLE_MUSIC_DEVELOPER_TOKEN");
  const musicUserToken = getPublicEnv("EXPO_PUBLIC_APPLE_MUSIC_USER_TOKEN");

  if (developerToken && musicUserToken) {
    const songIds = await findCatalogSongIds(playlist.playlist, developerToken);

    if (songIds.length > 0) {
      const created = await createLibraryPlaylist({
        description,
        developerToken,
        musicUserToken,
        name: playlistName,
        songIds
      });
      const url = created.data?.[0]?.attributes?.playParams?.id
        ? `https://music.apple.com/library/playlist/${created.data[0].attributes?.playParams?.id}`
        : undefined;

      if (url) {
        await Linking.openURL(url);
      }

      return {
        message: "created in apple music",
        openedUrl: url,
        status: "created"
      };
    }
  }

  const firstSong = playlist.playlist[0];
  const searchUrl = getAppleMusicSearchUrl(firstSong);
  await Linking.openURL(searchUrl);

  return {
    message: "opened apple music search",
    openedUrl: searchUrl,
    status: "needs-musickit"
  };
}

function getAppleMusicPlaylistName(week: WeekTheme) {
  return `Cosmic Queue ${week.rangeLabel}`;
}

async function findCatalogSongIds(songs: PlaylistSong[], developerToken: string) {
  const ids: string[] = [];

  for (const song of songs) {
    const query = encodeURIComponent(`${song.title} ${song.artist}`);
    const response = await fetch(
      `${APPLE_MUSIC_API_URL}/catalog/${DEFAULT_STOREFRONT}/search?term=${query}&types=songs&limit=1`,
      {
        headers: {
          Authorization: `Bearer ${developerToken}`
        }
      }
    );

    if (!response.ok) {
      continue;
    }

    const payload = (await response.json()) as AppleMusicSearchResponse;
    const result = payload.results?.songs?.data?.[0];

    if (result?.id) {
      ids.push(result.id);
    }
  }

  return ids;
}

async function createLibraryPlaylist({
  description,
  developerToken,
  musicUserToken,
  name,
  songIds
}: {
  description: string;
  developerToken: string;
  musicUserToken: string;
  name: string;
  songIds: string[];
}) {
  const response = await fetch(`${APPLE_MUSIC_API_URL}/me/library/playlists`, {
    body: JSON.stringify({
      attributes: {
        description,
        isPublic: false,
        name
      },
      relationships: {
        tracks: {
          data: songIds.map((id) => ({
            id,
            type: "songs"
          }))
        }
      }
    }),
    headers: {
      Authorization: `Bearer ${developerToken}`,
      "Content-Type": "application/json",
      "Music-User-Token": musicUserToken
    },
    method: "POST"
  });

  if (!response.ok) {
    throw new Error(`Apple Music playlist creation failed with ${response.status}`);
  }

  return (await response.json()) as AppleMusicCreatePlaylistResponse;
}

function getAppleMusicSearchUrl(song: PlaylistSong) {
  return `https://music.apple.com/us/search?term=${encodeURIComponent(`${song.title} ${song.artist}`)}`;
}

function getPublicEnv(name: string) {
  const maybeProcess = (globalThis as typeof globalThis & {
    process?: {
      env?: Record<string, string | undefined>;
    };
  }).process;

  return maybeProcess?.env?.[name];
}
