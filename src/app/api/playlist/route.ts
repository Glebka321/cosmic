import { NextResponse } from "next/server";
import { generatePlaylistWithHuggingFace } from "@/lib/api/huggingface";
import { createFallbackPlaylist } from "@/lib/playlist/fallback";
import type { GeneratePlaylistRequest } from "@/lib/playlist/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID JSON" }, { status: 400 });
  }

  if (!isGeneratePlaylistRequest(body)) {
    return NextResponse.json({ error: "INVALID PLAYLIST REQUEST" }, { status: 400 });
  }

  try {
    const playlist = await generatePlaylistWithHuggingFace(body);
    return NextResponse.json(playlist);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown playlist generation error";
    console.warn(`Playlist generation fell back locally: ${message}`);

    return NextResponse.json({
      ...createFallbackPlaylist(body),
      error: "HUGGING FACE REQUEST FAILED; USING LOCAL PLAYLIST."
    });
  }
}

function isGeneratePlaylistRequest(value: unknown): value is GeneratePlaylistRequest {
  const request = value as Partial<GeneratePlaylistRequest>;

  return (
    typeof request.birthDate === "string" &&
    typeof request.birthTime === "string" &&
    typeof request.place?.id === "string" &&
    typeof request.place?.label === "string" &&
    typeof request.chart?.sun === "string" &&
    typeof request.chart?.moon === "string" &&
    typeof request.chart?.rising === "string" &&
    typeof request.week?.rangeLabel === "string" &&
    typeof request.week?.title === "string" &&
    typeof request.week?.energy === "string"
  );
}
