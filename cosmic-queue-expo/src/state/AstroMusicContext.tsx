import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import { calculateAstroChart } from "../lib/astrology/calculations";
import type { AstroChart, BirthPlace, BirthProfile, WeekTheme } from "../lib/astrology/types";
import { getCurrentWeekTheme } from "../lib/astrology/week";
import { createFallbackPlaylist } from "../lib/playlist/fallback";
import { generatePlaylistWithHuggingFace } from "../lib/playlist/huggingface";
import type { GeneratePlaylistResponse } from "../lib/playlist/types";
import type { RootRouteName } from "../navigation/types";
import { refreshPlaylistNotificationsIfAllowed } from "../lib/notifications/playlistNotifications";

type SavedSession = {
  birthDate: string;
  birthTime: string;
  birthPlace: BirthPlace;
  playlist: GeneratePlaylistResponse;
};

type AstroMusicContextValue = {
  birthDate: string;
  birthPlace: BirthPlace | null;
  birthTime: string;
  chart: AstroChart | null;
  completeOnboarding: () => Promise<void>;
  generatePlaylist: () => Promise<boolean>;
  initialRouteName: RootRouteName;
  isGenerating: boolean;
  isOnboardingComplete: boolean;
  isRestoring: boolean;
  playlist: GeneratePlaylistResponse | null;
  profile: BirthProfile | null;
  setBirthDate: (value: string) => void;
  setBirthPlace: (value: BirthPlace | null) => void;
  setBirthTime: (value: string) => void;
  week: WeekTheme | null;
};

const SAVED_SESSION_KEY = "cosmic-queue:last-generated-session";
const ONBOARDING_KEY = "cosmic-queue:onboarding-complete";
const PLAYLIST_FALLBACK_ERROR = "HUGGING FACE REQUEST FAILED; USING LOCAL PLAYLIST.";

const AstroMusicContext = createContext<AstroMusicContextValue | null>(null);

export function AstroMusicProvider({ children }: { children: ReactNode }) {
  const [birthDate, setBirthDate] = useState("1998-10-25");
  const [birthTime, setBirthTime] = useState("07:31");
  const [birthPlace, setBirthPlace] = useState<BirthPlace | null>(null);
  const [playlist, setPlaylist] = useState<GeneratePlaylistResponse | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRestoring, setIsRestoring] = useState(true);
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);
  const [initialRouteName, setInitialRouteName] = useState<RootRouteName>("Intro");

  const profile = useMemo<BirthProfile | null>(() => {
    if (!birthDate || !birthTime || !birthPlace) {
      return null;
    }

    return {
      birthDate,
      birthTime,
      place: birthPlace
    };
  }, [birthDate, birthPlace, birthTime]);

  const chart = useMemo(() => (profile ? calculateAstroChart(profile) : null), [profile]);
  const week = useMemo(() => (chart ? getCurrentWeekTheme(chart) : null), [chart]);

  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      try {
        const saved = await AsyncStorage.getItem(SAVED_SESSION_KEY);
        const onboardingComplete = await AsyncStorage.getItem(ONBOARDING_KEY);

        if (!isMounted) {
          return;
        }

        setIsOnboardingComplete(onboardingComplete === "true");

        if (!saved) {
          return;
        }

        const parsed = JSON.parse(saved) as unknown;

        if (!isSavedSession(parsed) || !isMounted) {
          return;
        }

        setBirthDate(parsed.birthDate);
        setBirthTime(parsed.birthTime);
        setBirthPlace(parsed.birthPlace);
        setPlaylist(parsed.playlist);
        setInitialRouteName("Day");
        await refreshPlaylistNotificationsIfAllowed();
      } catch (error) {
        console.warn(error);
      } finally {
        if (isMounted) {
          setIsRestoring(false);
        }
      }
    }

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const completeOnboarding = useCallback(async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, "true");
    setIsOnboardingComplete(true);
  }, []);

  const generatePlaylist = useCallback(async () => {
    if (!profile || !chart || !week) {
      return false;
    }

    setIsGenerating(true);

    try {
      let nextPlaylist: GeneratePlaylistResponse;
      const request = { ...profile, chart, week };

      try {
        nextPlaylist = await generatePlaylistWithHuggingFace(request);
      } catch (error) {
        console.warn(error);
        nextPlaylist = {
          ...createFallbackPlaylist(request),
          error: PLAYLIST_FALLBACK_ERROR
        };
      }

      setPlaylist(nextPlaylist);
      await saveGeneratedSession({
        birthDate: profile.birthDate,
        birthTime: profile.birthTime,
        birthPlace: profile.place,
        playlist: nextPlaylist
      });

      return true;
    } finally {
      setIsGenerating(false);
    }
  }, [chart, profile, week]);

  const value = useMemo<AstroMusicContextValue>(
    () => ({
      birthDate,
      birthPlace,
      birthTime,
      chart,
      completeOnboarding,
      generatePlaylist,
      initialRouteName,
      isGenerating,
      isOnboardingComplete,
      isRestoring,
      playlist,
      profile,
      setBirthDate,
      setBirthPlace,
      setBirthTime,
      week
    }),
    [
      birthDate,
      birthPlace,
      birthTime,
      chart,
      completeOnboarding,
      generatePlaylist,
      initialRouteName,
      isGenerating,
      isOnboardingComplete,
      isRestoring,
      playlist,
      profile,
      week
    ]
  );

  return <AstroMusicContext.Provider value={value}>{children}</AstroMusicContext.Provider>;
}

export function useAstroMusic() {
  const value = useContext(AstroMusicContext);

  if (!value) {
    throw new Error("useAstroMusic must be used within AstroMusicProvider");
  }

  return value;
}

async function saveGeneratedSession(session: SavedSession) {
  try {
    await AsyncStorage.setItem(SAVED_SESSION_KEY, JSON.stringify(session));
  } catch (error) {
    console.warn(error);
  }
}

function isSavedSession(value: unknown): value is SavedSession {
  const session = value as Partial<SavedSession>;

  return (
    typeof session.birthDate === "string" &&
    typeof session.birthTime === "string" &&
    typeof session.birthPlace?.id === "string" &&
    typeof session.birthPlace?.label === "string" &&
    typeof session.birthPlace?.latitude === "number" &&
    typeof session.birthPlace?.longitude === "number" &&
    typeof session.birthPlace?.utcOffset === "number" &&
    typeof session.playlist?.theme === "string" &&
    Array.isArray(session.playlist?.playlist)
  );
}
