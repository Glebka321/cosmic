import type { GeneratePlaylistRequest, GeneratePlaylistResponse, PlaylistSong } from "@/lib/playlist/types";

const HF_CHAT_COMPLETIONS_URL = "https://router.huggingface.co/v1/chat/completions";
const DEFAULT_MODEL = "deepseek-ai/DeepSeek-V4-Flash";
const REQUEST_TIMEOUT_MS = 12000;

type HuggingFaceChatResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

type ParsedPlaylist = {
  theme?: string;
  playlist?: Array<Partial<PlaylistSong>>;
};

export async function generatePlaylistWithHuggingFace(
  request: GeneratePlaylistRequest
): Promise<GeneratePlaylistResponse> {
  const token = process.env.HF_TOKEN;
  const model = process.env.HF_MODEL ?? DEFAULT_MODEL;

  if (!token) {
    throw new Error("HF_TOKEN is missing");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const response = await fetch(HF_CHAT_COMPLETIONS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    signal: controller.signal,
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "system",
          content:
            "You are an expert music curator and modern astrologer. Return only strict JSON. Do not include lyrics."
        },
        {
          role: "user",
          content: buildPlaylistPrompt(request)
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.9,
      max_tokens: 2400
    })
  }).finally(() => clearTimeout(timeout));

  if (!response.ok) {
    throw new Error(`Hugging Face request failed with ${response.status}`);
  }

  const payload = (await response.json()) as HuggingFaceChatResponse;
  const content = payload.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("Hugging Face returned no playlist content");
  }

  return {
    source: "huggingface",
    model,
    ...parsePlaylistResponse(content, request)
  };
}

function buildPlaylistPrompt(request: GeneratePlaylistRequest) {
  return `
CREATE ONE WEEKLY ASTROLOGY MUSIC PLAYLIST.

PROFILE:
- BIRTH DATE: ${request.birthDate}
- BIRTH TIME: ${request.birthTime}
- BIRTH PLACE: ${request.place.label}
- SUN SIGN: ${request.chart.sun}
- MOON SIGN: ${request.chart.moon}
- RISING SIGN: ${request.chart.rising}

CURRENT WEEK:
- DATES: ${request.week.rangeLabel}
- THEME: ${request.week.title}
- ENERGY: ${request.week.energy}

REQUIREMENTS:
- EXACTLY 18 SONGS.
- USE REAL SONG TITLES AND REAL ARTISTS.
- MIX RECOGNIZABLE AND DISCOVERY-LEANING TRACKS.
- NO LYRICS.
- RETURN JSON WITH THIS SHAPE:
{
  "theme": "string",
  "playlist": [
    { "title": "string", "artist": "string", "reason": "string" }
  ]
}
`;
}

function parsePlaylistResponse(content: string, request: GeneratePlaylistRequest) {
  const parsed = JSON.parse(extractJsonObject(content)) as ParsedPlaylist;
  const playlist = normalizePlaylist(parsed.playlist);

  if (playlist.length !== 18) {
    throw new Error("Generated playlist did not contain exactly 18 songs");
  }

  return {
    theme: parsed.theme?.trim() || request.week.title,
    playlist
  };
}

function extractJsonObject(content: string) {
  const first = content.indexOf("{");
  const last = content.lastIndexOf("}");

  if (first === -1 || last === -1 || last <= first) {
    throw new Error("Generated content was not JSON");
  }

  return content.slice(first, last + 1);
}

function normalizePlaylist(value: ParsedPlaylist["playlist"]) {
  if (!Array.isArray(value)) {
    throw new Error("Generated playlist was not an array");
  }

  return value.map((item) => ({
    title: String(item.title ?? "").trim(),
    artist: String(item.artist ?? "").trim(),
    reason: String(item.reason ?? "").trim()
  }));
}
