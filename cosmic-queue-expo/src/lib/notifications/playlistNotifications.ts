import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

const NOTIFICATION_IDS_KEY = "cosmic-queue:playlist-notification-ids";
const NOTIFICATION_COUNT = 12;
const EASTERN_TIME_ZONE = "America/New_York";
const PLAYLIST_NOTIFICATION_COPY = [
  "your weekly queue is ready",
  "the stars picked something new",
  "a fresh cosmic queue is waiting",
  "new week, new signal",
  "your monday playlist just landed",
  "the week has a new sound"
];

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true
  })
});

export async function requestAndSchedulePlaylistNotifications() {
  const current = await Notifications.getPermissionsAsync();
  const permission =
    current.granted || current.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
      ? current
      : await Notifications.requestPermissionsAsync({
          ios: {
            allowAlert: true,
            allowBadge: false,
            allowSound: true
          }
        });

  if (!permission.granted && permission.ios?.status !== Notifications.IosAuthorizationStatus.PROVISIONAL) {
    return false;
  }

  await schedulePlaylistNotifications();

  return true;
}

export async function refreshPlaylistNotificationsIfAllowed() {
  const current = await Notifications.getPermissionsAsync();

  if (current.granted || current.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) {
    await schedulePlaylistNotifications();
  }
}

export async function schedulePlaylistNotifications() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("weekly-playlists", {
      importance: Notifications.AndroidImportance.DEFAULT,
      name: "Weekly playlists"
    });
  }

  await cancelSavedPlaylistNotifications();

  const ids: string[] = [];
  const dates = getUpcomingMondayNoonEasternDates(NOTIFICATION_COUNT);

  for (let index = 0; index < dates.length; index += 1) {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        body: PLAYLIST_NOTIFICATION_COPY[index % PLAYLIST_NOTIFICATION_COPY.length],
        data: {
          screen: "day",
          source: "weekly-playlist"
        },
        sound: "default",
        title: "new playlist for you"
      },
      trigger: {
        channelId: "weekly-playlists",
        date: dates[index],
        type: Notifications.SchedulableTriggerInputTypes.DATE
      }
    });

    ids.push(id);
  }

  await AsyncStorage.setItem(NOTIFICATION_IDS_KEY, JSON.stringify(ids));
}

async function cancelSavedPlaylistNotifications() {
  try {
    const stored = await AsyncStorage.getItem(NOTIFICATION_IDS_KEY);
    const ids = stored ? (JSON.parse(stored) as unknown) : [];

    if (Array.isArray(ids)) {
      await Promise.all(
        ids
          .filter((id): id is string => typeof id === "string")
          .map((id) => Notifications.cancelScheduledNotificationAsync(id))
      );
    }
  } catch (error) {
    console.warn(error);
  }
}

function getUpcomingMondayNoonEasternDates(count: number) {
  const dates: Date[] = [];
  const cursor = new Date();

  while (dates.length < count) {
    const easternParts = getTimeZoneParts(cursor, EASTERN_TIME_ZONE);
    const daysUntilMonday = (1 - easternParts.weekday + 7) % 7;
    const candidateUtc = getUtcDateForTimeZoneLocal(
      easternParts.year,
      easternParts.month,
      easternParts.day + daysUntilMonday + dates.length * 7,
      12,
      0,
      EASTERN_TIME_ZONE
    );

    if (candidateUtc.getTime() > Date.now() + 60 * 1000) {
      dates.push(candidateUtc);
    } else {
      cursor.setDate(cursor.getDate() + 1);
    }
  }

  return dates;
}

function getUtcDateForTimeZoneLocal(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string
) {
  const localMilliseconds = Date.UTC(year, month - 1, day, hour, minute);
  let utcMilliseconds = localMilliseconds;

  for (let iteration = 0; iteration < 3; iteration += 1) {
    const offset = getUtcOffsetAtInstant(timeZone, new Date(utcMilliseconds));
    utcMilliseconds = localMilliseconds - offset * 60 * 60 * 1000;
  }

  return new Date(utcMilliseconds);
}

function getUtcOffsetAtInstant(timeZone: string, date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
    minute: "2-digit",
    month: "2-digit",
    timeZone,
    year: "numeric"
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

function getTimeZoneParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "2-digit",
    timeZone,
    weekday: "short",
    year: "numeric"
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const weekdayByName: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6
  };

  return {
    day: Number(values.day),
    month: Number(values.month),
    weekday: weekdayByName[values.weekday] ?? 0,
    year: Number(values.year)
  };
}
