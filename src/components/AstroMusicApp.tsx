"use client";

import { useMemo, useState } from "react";
import { calculateAstroChart } from "@/lib/astrology/calculations";
import {
  formatBirthDate,
  formatBirthTime,
  formatPlace,
  formatRecapBirthDate,
} from "@/lib/astrology/format";
import { getCurrentWeekTheme } from "@/lib/astrology/week";
import { DateWheelPicker } from "@/components/wheel/DateWheelPicker";
import { PlaceSearchPicker } from "@/components/PlaceSearchPicker";
import { TimeWheelPicker } from "@/components/wheel/TimeWheelPicker";
import type {
  AstroChart,
  BirthPlace,
  BirthProfile,
  WeekTheme,
} from "@/lib/astrology/types";
import type { GeneratePlaylistResponse } from "@/lib/playlist/types";

type Step =
  | "intro"
  | "birthDate"
  | "birthTime"
  | "birthPlace"
  | "recap"
  | "week"
  | "playlist";

export function AstroMusicApp() {
  const [step, setStep] = useState<Step>("intro");
  const [birthDate, setBirthDate] = useState("1998-10-25");
  const [birthTime, setBirthTime] = useState("07:31");
  const [birthPlace, setBirthPlace] = useState<BirthPlace | null>(null);
  const [playlist, setPlaylist] = useState<GeneratePlaylistResponse | null>(
    null,
  );
  const [isGenerating, setIsGenerating] = useState(false);

  const profile = useMemo<BirthProfile | null>(() => {
    if (!birthDate || !birthTime || !birthPlace) {
      return null;
    }

    return {
      birthDate,
      birthTime,
      place: birthPlace,
    };
  }, [birthDate, birthTime, birthPlace]);

  const chart = useMemo(
    () => (profile ? calculateAstroChart(profile) : null),
    [profile],
  );
  const week = useMemo(
    () => (chart ? getCurrentWeekTheme(chart) : null),
    [chart],
  );

  async function generatePlaylist() {
    if (!profile || !chart || !week) {
      return;
    }

    setIsGenerating(true);

    try {
      const response = await fetch("/api/playlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...profile,
          chart,
          week,
        }),
      });
      const data = (await response.json()) as GeneratePlaylistResponse;
      setPlaylist(data);
      setStep("playlist");
    } finally {
      setIsGenerating(false);
    }
  }

  if (step === "intro") {
    return <IntroScreen onContinue={() => setStep("birthDate")} />;
  }

  if (step === "birthDate") {
    return (
      <PickerScreen
        label="BIRTH DATE"
        value={formatBirthDate(birthDate)}
        onNext={() => setStep("birthTime")}
      >
        <DateWheelPicker onChange={setBirthDate} value={birthDate} />
      </PickerScreen>
    );
  }

  if (step === "birthTime") {
    return (
      <PickerScreen
        label="BIRTH TIME"
        value={formatBirthTime(birthTime)}
        onNext={() => setStep("birthPlace")}
      >
        <TimeWheelPicker onChange={setBirthTime} value={birthTime} />
      </PickerScreen>
    );
  }

  if (step === "birthPlace") {
    return (
      <PickerScreen
        label="BIRTH PLACE"
        value={formatPlace(birthPlace?.label)}
        disabled={!birthPlace}
        onNext={() => setStep("recap")}
      >
        <PlaceSearchPicker onChange={setBirthPlace} value={birthPlace} />
      </PickerScreen>
    );
  }

  if (step === "recap" && profile && chart) {
    return (
      <RecapScreen
        chart={chart}
        profile={profile}
        onContinue={() => setStep("week")}
      />
    );
  }

  if (step === "week" && chart && week) {
    return (
      <WeekScreen
        chart={chart}
        isGenerating={isGenerating}
        onGenerate={generatePlaylist}
        week={week}
      />
    );
  }

  if (step === "playlist" && playlist && chart && week) {
    return <PlaylistScreen chart={chart} playlist={playlist} week={week} />;
  }

  return <IntroScreen onContinue={() => setStep("birthDate")} />;
}

function IntroScreen({ onContinue }: { onContinue: () => void }) {
  return (
    <main className="screen introScreen">
      <section className="introCopy" aria-labelledby="intro-title">
        <h1 id="intro-title">COSMIC </h1>
        <h1 id="intro-title">. QUEUE</h1>
        <p>
          one playlist <br /> once a week <br />
          based on the stars
        </p>
      </section>
      <button className="bottomAction" onClick={onContinue} type="button">
        CONTINUE
      </button>
    </main>
  );
}

function PickerScreen({
  children,
  disabled = false,
  label,
  onNext,
  value,
}: {
  children: React.ReactNode;
  disabled?: boolean;
  label: string;
  onNext: () => void;
  value: string;
}) {
  return (
    <main className="screen upperScreen pickerScreen">
      <section className="pickerField">
        <p className="fieldLabel">{label}</p>
        <p className="fieldValue">{value}</p>
      </section>
      <section className="wheelDock" aria-label={`${label} CONTROLS`}>
        {children}
      </section>
      <button
        className="bottomAction"
        disabled={disabled}
        onClick={onNext}
        type="button"
      >
        CONTINUE
      </button>
    </main>
  );
}

function RecapScreen({
  chart,
  onContinue,
  profile,
}: {
  chart: AstroChart;
  onContinue: () => void;
  profile: BirthProfile;
}) {
  return (
    <main className="screen upperScreen recapScreen">
      <h1 className="recapSign">{chart.sun}</h1>

      <section className="recapDetail recapDate">
        <p className="fieldLabel">BIRTH DATE</p>
        <p className="fieldValue">{formatRecapBirthDate(profile.birthDate)}</p>
      </section>

      <section className="recapDetail recapTime">
        <p className="fieldLabel">BIRTH TIME</p>
        <p className="fieldValue">{formatBirthTime(profile.birthTime)}</p>
      </section>

      <section className="recapDetail recapPlace">
        <p className="fieldLabel">BIRTH PLACE</p>
        <p className="fieldValue">{formatPlace(profile.place.label)}</p>
      </section>

      <button className="bottomAction" onClick={onContinue} type="button">
        CONTINUE
      </button>
    </main>
  );
}

function WeekScreen({
  chart,
  isGenerating,
  onGenerate,
  week,
}: {
  chart: AstroChart;
  isGenerating: boolean;
  onGenerate: () => void;
  week: WeekTheme;
}) {
  return (
    <main className="screen weekScreen">
      <section className="chartBlock">
        <p className="weekLabel">SIGN</p>
        <p className="chartLine">
          {chart.sun} SUN
          <br />
          {chart.moon} MOON
          <br />
          {chart.rising} RISING
        </p>
      </section>

      <section className="weekDateBlock">
        <p className="weekLabel">WEEK</p>
        <h2 className="weekDates">{week.rangeLabel}</h2>
      </section>

      <section className="themeBlock">
        <p className="weekLabel">THEME</p>
        {/* <h2 className="themeTitle">{week.title.toLowerCase()}</h2> */}
        <p className="energyLine">{week.energy.toLowerCase()}</p>
      </section>

      <button
        className="bottomAction"
        disabled={isGenerating}
        onClick={onGenerate}
        type="button"
      >
        {isGenerating ? "generating" : "generate playlist"}
      </button>
    </main>
  );
}

function PlaylistScreen({
  chart,
  playlist,
  week,
}: {
  chart: AstroChart;
  playlist: GeneratePlaylistResponse;
  week: WeekTheme;
}) {
  return (
    <main className="playlistScreen">
      <header className="playlistHeader">
        <p className="fieldLabel playlistDate">{week.rangeLabel}</p>
        <h1>{playlist.theme.toLowerCase()}</h1>
        <p className="chartSummary">
          {chart.sun} SUN / {chart.moon} MOON / {chart.rising} RISING
        </p>
      </header>

      <ol className="playlistList">
        {playlist.playlist.map((song, index) => (
          <li className="songRow" key={`${song.title}-${song.artist}-${index}`}>
            <span className="songNumber">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <p>
                {song.title} | {song.artist}{" "}
              </p>
              {/* <p>{song.artist}</p> */}
              <p className="songReason">{song.reason.toLowerCase()}</p>
            </div>
          </li>
        ))}
      </ol>
    </main>
  );
}
