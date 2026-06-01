import { useMemo } from "react";
import { StyleSheet, useWindowDimensions } from "react-native";
import { COLORS, FONT_MAIN, contentWidth } from "../theme";

export function useScreenStyles() {
  const { height, width } = useWindowDimensions();
  const pageWidth = contentWidth(width);

  return useMemo(
    () => createScreenStyles(pageWidth, height),
    [height, pageWidth],
  );
}

export function usePlaylistStyles() {
  const { height, width } = useWindowDimensions();
  const pageWidth = contentWidth(width, 720);

  return useMemo(
    () => createPlaylistStyles(pageWidth, height),
    [height, pageWidth],
  );
}

function createScreenStyles(pageWidth: number, height: number) {
  const row = Math.max(height, 640) / 12;
  const screenGutter = 14;
  const chartBlockHeight = 158;
  const weekDateBlockHeight = 78;
  const permissionIntroHeight = 105;
  const permissionBlockHeight = 160;
  const dayTitleHeight = 54;
  const introTextSize = 24;
  const fieldLabelSize = 22;
  const fieldValueSize = 40;
  const recapSignSize = 42;
  const recapValueSize = 38;
  const weekLabelSize = 16;
  const chartLineSize = 30;
  const energySize = 20;
  const actionSize = 20;
  const bodyForeground = "#343434";

  return StyleSheet.create({
    screenOuter: {
      alignItems: "center",
      backgroundColor: COLORS.background,
      flex: 1,
    },
    screen: {
      backgroundColor: COLORS.background,
      color: COLORS.foreground,
      flex: 1,
      maxWidth: 520,
      paddingBottom: 18,
      paddingHorizontal: screenGutter,
      paddingTop: 18,
      width: "100%",
    },
    introCopy: {
      height: row * 3.2,
      justifyContent: "center",
      marginHorizontal: screenGutter,
      marginTop: row * 3.7,
    },
    introLogo: {
      height: 90,
      marginBottom: 34,
      width: Math.min(360, pageWidth - screenGutter * 2),
    },
    title: {
      color: COLORS.foreground,
      fontFamily: FONT_MAIN,
      fontSize: 48,
      fontWeight: "400",
      paddingBottom: 10,
    },
    red: {
      color: COLORS.red,
    },
    introText: {
      color: COLORS.foreground,
      fontFamily: FONT_MAIN,
      fontSize: introTextSize,
      fontWeight: "400",
      letterSpacing: 0,
      lineHeight: 31,
      maxWidth: 330,
    },
    introFooter: {
      marginBottom: 0,
      marginHorizontal: screenGutter,
      marginTop: "auto",
      rowGap: 24,
    },
    introAuthBlock: {
      alignSelf: "flex-start",
    },
    appleSignInButton: {
      height: 80,
      width: 200,
    },
    pickerField: {
      height: row * 3,
      justifyContent: "flex-end",
      marginHorizontal: screenGutter,
      marginTop: row * 3,
    },
    fieldLabel: {
      color: COLORS.foreground,
      fontFamily: FONT_MAIN,
      fontSize: fieldLabelSize,
      fontWeight: "400",
      letterSpacing: 0,
      lineHeight: 29,
      marginBottom: 26,
      textTransform: "uppercase",
    },
    fieldValue: {
      color: COLORS.foreground,
      fontFamily: FONT_MAIN,
      fontSize: fieldValueSize,
      fontWeight: "400",
      letterSpacing: 0,
      lineHeight: 52,
      textTransform: "uppercase",
    },
    wheelDock: {
      height: row * 4,
      justifyContent: "center",
      marginHorizontal: screenGutter,
    },
    bottomAction: {
      alignSelf: "flex-end",
      backgroundColor: COLORS.background,
      marginTop: "auto",
      minHeight: 44,
      paddingLeft: 12,
      zIndex: 10,
    },
    inlineBottomAction: {
      marginTop: 0,
    },
    bottomActionText: {
      color: COLORS.foreground,
      fontFamily: FONT_MAIN,
      fontSize: actionSize,
      fontWeight: "400",
      letterSpacing: 0,
      lineHeight: 28,
      textTransform: "uppercase",
    },
    solidBottomAction: {
      alignItems: "center",
      backgroundColor: COLORS.foreground,
      justifyContent: "center",
      minHeight: 56,
      paddingHorizontal: 20,
      paddingVertical: 14,
    },
    solidBottomActionText: {
      color: COLORS.background,
    },
    lowercaseText: {
      textTransform: "lowercase",
    },
    disabled: {
      opacity: 0.34,
    },
    pressed: {
      opacity: 0.65,
    },
    recapBody: {
      flex: 1,
      justifyContent: "space-between",
      paddingBottom: 28,
    },
    recapSign: {
      color: COLORS.foreground,
      fontFamily: FONT_MAIN,
      fontSize: recapSignSize,
      fontWeight: "400",
      letterSpacing: 0,
      lineHeight: 54,
      marginHorizontal: screenGutter,
      marginTop: row * 0.72,
      textTransform: "uppercase",
    },
    recapDetail: {
      marginHorizontal: screenGutter,
    },
    recapDate: {
      marginTop: 0,
    },
    recapTime: {
      marginLeft: pageWidth * 0.48,
      marginTop: 0,
    },
    recapPlace: {
      marginTop: 0,
    },
    recapLabel: {
      marginBottom: 22,
    },
    recapValue: {
      fontSize: recapValueSize,
      lineHeight: 50,
    },
    rightText: {
      textAlign: "right",
    },
    chartBlock: {
      marginHorizontal: screenGutter,
      marginTop: row,
    },
    weekLabel: {
      color: COLORS.foreground,
      fontFamily: FONT_MAIN,
      fontSize: weekLabelSize,
      fontWeight: "400",
      letterSpacing: 0,
      lineHeight: 22,
      marginBottom: 16,
      textTransform: "uppercase",
    },
    chartLine: {
      color: COLORS.foreground,
      fontFamily: FONT_MAIN,
      fontSize: chartLineSize,
      fontWeight: "400",
      letterSpacing: 0,
      lineHeight: 40,
      textTransform: "uppercase",
    },
    weekDateBlock: {
      marginHorizontal: screenGutter,
      marginTop: Math.max(32, row * 4 - chartBlockHeight),
    },
    weekDates: {
      color: COLORS.foreground,
      fontFamily: FONT_MAIN,
      fontSize: chartLineSize,
      fontWeight: "400",
      letterSpacing: 0,
      lineHeight: 40,
      textTransform: "uppercase",
    },
    themeBlock: {
      marginHorizontal: screenGutter,
      marginTop: Math.max(28, row * 2 - weekDateBlockHeight),
    },
    energyLine: {
      color: COLORS.foreground,
      fontFamily: FONT_MAIN,
      fontSize: energySize,
      fontWeight: "400",
      letterSpacing: 0,
      lineHeight: 27,
      maxWidth: 360,
      textTransform: "lowercase",
    },
    permissionIntroBlock: {
      marginHorizontal: screenGutter,
      marginTop: row * 2.25,
    },
    permissionTitle: {
      color: COLORS.foreground,
      fontFamily: FONT_MAIN,
      fontSize: 38,
      fontWeight: "400",
      letterSpacing: 0,
      lineHeight: 50,
      maxWidth: 420,
      textTransform: "lowercase",
    },
    permissionBlock: {
      marginHorizontal: screenGutter,
      marginTop: Math.max(52, row * 2.95 - permissionIntroHeight),
    },
    permissionLocationBlock: {
      marginTop: Math.max(30, row * 2.35 - permissionBlockHeight),
    },
    permissionLabel: {
      color: COLORS.foreground,
      fontFamily: FONT_MAIN,
      fontSize: 16,
      fontWeight: "400",
      letterSpacing: 0,
      lineHeight: 22,
      marginBottom: 12,
      textTransform: "uppercase",
    },
    permissionBody: {
      color: COLORS.foreground,
      fontFamily: FONT_MAIN,
      fontSize: 22,
      fontWeight: "400",
      letterSpacing: 0,
      lineHeight: 30,
      marginBottom: 18,
      maxWidth: 390,
      textTransform: "lowercase",
    },
    permissionButton: {
      alignItems: "center",
      alignSelf: "flex-start",
      backgroundColor: COLORS.foreground,
      justifyContent: "center",
      minHeight: 48,
      paddingHorizontal: 18,
      paddingVertical: 12,
    },
    permissionButtonText: {
      color: COLORS.background,
      fontFamily: FONT_MAIN,
      fontSize: 18,
      fontWeight: "400",
      letterSpacing: 0,
      lineHeight: 24,
      textTransform: "lowercase",
    },
    dayTitleBlock: {
      marginHorizontal: screenGutter,
      marginTop: row * 1.45,
    },
    dayTitle: {
      color: COLORS.foreground,
      fontFamily: FONT_MAIN,
      fontSize: 42,
      fontWeight: "400",
      letterSpacing: 0,
      lineHeight: 54,
      textTransform: "uppercase",
    },
    dayBreakdownBlock: {
      marginHorizontal: screenGutter,
      marginTop: Math.max(44, row * 1.9 - dayTitleHeight),
    },
    dayBody: {
      color: bodyForeground,
      fontFamily: FONT_MAIN,
      fontSize: 18,
      fontWeight: "200",
      letterSpacing: 0,
      lineHeight: 24,
      maxWidth: 430,
      textTransform: "lowercase",
    },
    daySectionBlock: {
      marginHorizontal: screenGutter,
      marginTop: Math.max(34, row * 0.4),
    },
    dayMoonBlock: {
      marginHorizontal: screenGutter,
      marginTop: Math.max(34, row * 0.4),
    },
    moonLine: {
      color: COLORS.foreground,
      fontFamily: FONT_MAIN,
      fontSize: 30,
      fontWeight: "400",
      letterSpacing: 0,
      lineHeight: 40,
      marginBottom: 14,
      textTransform: "uppercase",
    },
    moonDetail: {
      color: bodyForeground,
      fontFamily: FONT_MAIN,
      fontSize: 22,
      fontWeight: "400",
      letterSpacing: 0,
      lineHeight: 30,
      textTransform: "uppercase",
    },
    dayBackLink: {
      alignSelf: "flex-start",
      marginHorizontal: screenGutter,
      marginTop: "auto",
      minHeight: 44,
      justifyContent: "center",
    },
    dayBackLinkText: {
      color: COLORS.foreground,
      fontFamily: FONT_MAIN,
      fontSize: 18,
      fontWeight: "200",
      letterSpacing: 0,
      lineHeight: 28,
      // textDecorationLine: "underline",
      textTransform: "lowercase",
    },
  });
}

function createPlaylistStyles(pageWidth: number, height: number) {
  const pagePadding = 18;
  const titleSize = 44;
  const songTitleSize = 17;

  return StyleSheet.create({
    playlistOuter: {
      alignItems: "center",
      backgroundColor: COLORS.background,
      flex: 1,
      position: "relative",
    },
    shareRenderRoot: {
      height: 1920,
      left: -1200,
      position: "absolute",
      top: 0,
      width: 1080,
    },
    playlistScroll: {
      backgroundColor: COLORS.background,
      maxWidth: 720,
      width: "100%",
    },
    playlistContent: {
      minHeight: height,
      paddingBottom: 48,
      paddingHorizontal: pagePadding,
      paddingTop: 24,
    },
    playlistHeader: {
      minHeight: Math.max(500, height * 0.5),
      paddingTop: 42,
    },
    playlistChartBlock: {
      alignSelf: "stretch",
    },
    playlistWeekBlock: {
      marginTop: Math.max(60, height * 0.02),
    },
    playlistThemeBlock: {
      marginTop: Math.max(76, height * 0.16),
    },
    weekLabel: {
      color: COLORS.foreground,
      fontFamily: FONT_MAIN,
      fontSize: 16,
      fontWeight: "400",
      letterSpacing: 0,
      lineHeight: 22,
      marginBottom: 16,
      textTransform: "uppercase",
    },
    chartLine: {
      color: COLORS.foreground,
      fontFamily: FONT_MAIN,
      fontSize: 30,
      fontWeight: "400",
      letterSpacing: 0,
      lineHeight: 40,
      textTransform: "uppercase",
    },
    weekDates: {
      color: COLORS.foreground,
      fontFamily: FONT_MAIN,
      fontSize: 30,
      fontWeight: "400",
      letterSpacing: 0,
      lineHeight: 40,
      textTransform: "uppercase",
    },
    rightText: {
      textAlign: "right",
    },
    playlistTitle: {
      color: COLORS.foreground,
      fontFamily: FONT_MAIN,
      fontSize: titleSize,
      fontWeight: "400",
      letterSpacing: 0,
      lineHeight: 56,
      marginBottom: 24,
      maxWidth: pageWidth - pagePadding * 2,
      textTransform: "lowercase",
    },
    playlistActionRow: {
      columnGap: 10,
      flexDirection: "row",
      marginTop: 42,
    },
    shareButton: {
      alignItems: "center",
      backgroundColor: COLORS.foreground,
      flex: 1,
      justifyContent: "center",
      minHeight: 50,
      minWidth: 0,
      paddingHorizontal: 10,
      paddingVertical: 12,
    },
    appleMusicButton: {
      alignItems: "center",
      backgroundColor: COLORS.background,
      borderColor: COLORS.foreground,
      borderWidth: 2,
      flex: 1,
      justifyContent: "center",
      minHeight: 50,
      minWidth: 0,
      paddingHorizontal: 10,
      paddingVertical: 12,
    },
    shareButtonText: {
      color: COLORS.background,
      fontFamily: FONT_MAIN,
      fontSize: 16,
      fontWeight: "400",
      letterSpacing: 0,
      lineHeight: 22,
      textAlign: "center",
      textTransform: "lowercase",
    },
    appleMusicButtonText: {
      color: COLORS.foreground,
      fontFamily: FONT_MAIN,
      fontSize: 16,
      fontWeight: "400",
      letterSpacing: 0,
      lineHeight: 22,
      textAlign: "center",
      textTransform: "lowercase",
    },
    shareButtonPressed: {
      opacity: 0.74,
    },
    shareButtonDisabled: {
      opacity: 0.34,
    },
    playlistList: {
      rowGap: 30,
    },
    songRow: {
      alignItems: "flex-start",
      columnGap: 18,
      flexDirection: "row",
    },
    songNumber: {
      color: COLORS.foreground,
      fontFamily: FONT_MAIN,
      fontSize: songTitleSize,
      fontWeight: "400",
      includeFontPadding: false,
      letterSpacing: 0,
      lineHeight: 24,
      width: 44,
    },
    songBody: {
      flex: 1,
      minWidth: 0,
    },
    songText: {
      color: COLORS.foreground,
      fontFamily: FONT_MAIN,
      fontSize: songTitleSize,
      fontWeight: "400",
      includeFontPadding: false,
      letterSpacing: 0,
      lineHeight: 24,
    },
    songReason: {
      maxWidth: 560,
      paddingTop: 12,
      textTransform: "lowercase",
      opacity: 0.5,
    },
  });
}

export const shareCardStyles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.background,
    height: 1920,
    overflow: "hidden",
    paddingHorizontal: 36,
    width: 1080,
  },
  chartBlock: {
    marginTop: 300,
  },
  weekBlock: {
    marginTop: 316,
  },
  songBlock: {
    marginTop: 70,
  },
  label: {
    color: COLORS.foreground,
    fontFamily: FONT_MAIN,
    fontSize: 42,
    fontWeight: "400",
    letterSpacing: 0,
    lineHeight: 56,
    marginBottom: 46,
    textTransform: "uppercase",
  },
  chartLine: {
    color: COLORS.foreground,
    fontFamily: FONT_MAIN,
    fontSize: 78,
    fontWeight: "400",
    letterSpacing: 0,
    lineHeight: 102,
    textTransform: "uppercase",
  },
  weekDates: {
    color: COLORS.foreground,
    fontFamily: FONT_MAIN,
    fontSize: 72,
    fontWeight: "400",
    letterSpacing: 0,
    lineHeight: 92,
    textTransform: "uppercase",
  },
  songRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    marginBottom: 22,
  },
  songNumber: {
    color: COLORS.foreground,
    fontFamily: FONT_MAIN,
    fontSize: 30,
    fontWeight: "400",
    includeFontPadding: false,
    letterSpacing: 0,
    lineHeight: 44,
    width: 74,
  },
  songText: {
    color: COLORS.foreground,
    flex: 1,
    fontFamily: FONT_MAIN,
    fontSize: 34,
    fontWeight: "400",
    includeFontPadding: false,
    letterSpacing: 0,
    lineHeight: 44,
  },
  rightText: {
    textAlign: "right",
  },
  appName: {
    color: COLORS.foreground,
    fontFamily: FONT_MAIN,
    fontSize: 46,
    fontWeight: "400",
    letterSpacing: 0,
    lineHeight: 54,
    marginBottom: 72,
    marginTop: "auto",
    textTransform: "uppercase",
  },
});
