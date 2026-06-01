import { forwardRef } from "react";
import { Text, View } from "react-native";
import type { AstroChart, WeekTheme } from "../lib/astrology/types";
import type { GeneratePlaylistResponse } from "../lib/playlist/types";
import { shareCardStyles } from "../styles/appStyles";

export const ShareStoryCard = forwardRef<
  View,
  {
    chart: AstroChart;
    playlist: GeneratePlaylistResponse;
    week: WeekTheme;
  }
>(function ShareStoryCard({ chart, playlist, week }, ref) {
  return (
    <View collapsable={false} ref={ref} style={shareCardStyles.card}>
      <View style={shareCardStyles.chartBlock}>
        <Text style={shareCardStyles.label}>SIGN</Text>
        <Text style={shareCardStyles.chartLine}>
          {chart.sun} SUN{"\n"}
          {chart.moon} MOON{"\n"}
          {chart.rising} RISING
        </Text>
      </View>

      <View style={shareCardStyles.weekBlock}>
        <Text style={[shareCardStyles.label, shareCardStyles.rightText]}>WEEK</Text>
        <Text style={[shareCardStyles.weekDates, shareCardStyles.rightText]}>{week.rangeLabel}</Text>
      </View>

      <View style={shareCardStyles.songBlock}>
        <Text style={shareCardStyles.label}>PLAYLIST</Text>
        {playlist.playlist.slice(0, 6).map((song, index) => (
          <View key={`${song.title}-${song.artist}-${index}`} style={shareCardStyles.songRow}>
            <Text style={shareCardStyles.songNumber}>{String(index + 1).padStart(2, "0")}</Text>
            <Text numberOfLines={1} style={shareCardStyles.songText}>
              {song.title} | {song.artist}
            </Text>
          </View>
        ))}
      </View>

      <Text style={shareCardStyles.appName}>COSMIC{"\n"}QUEUE</Text>
    </View>
  );
});
