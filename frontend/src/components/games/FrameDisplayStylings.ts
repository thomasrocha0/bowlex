import { StyleSheet } from "react-native";
import { Palette } from "../Palette";

/**
 * Sizes for the read-only frame at scale 1 (the minimum). Every value here is
 * multiplied by the frame scale, so the whole frame grows proportionally.
 */
export const FRAME_LAYOUT = {
  borderWidth: 1,
  borderRadius: 4,
  padding: 3,
  rollsPaddingHorizontal: 3,
  rollGap: 3,
  rowGap: 1,
  rollDelimiterWidth: 1,
  rowDelimiterWidth: 1,
  frameNumberPadding: 1,
  fontSize: 14,
  frameNumberFontSize: 11,
  rollMinWidth: 11,
  scoreMinHeight: 17,
  frameGap: 2,
} as const;

/** Rolls shown in a frame: two in frames 1-9, three in the 10th. */
export type RollSlots = 2 | 3;

/** Width of a frame at scale 1, from FRAME_LAYOUT (each roll is at least rollMinWidth wide). */
export function getNaturalFrameWidth(rollSlots: RollSlots): number {
  const L = FRAME_LAYOUT;
  return (
    2 * (L.borderWidth + L.padding + L.rollsPaddingHorizontal) +
    rollSlots * L.rollMinWidth +
    (rollSlots - 1) * (2 * L.rollGap + L.rollDelimiterWidth)
  );
}

/**
 * Frames 1-9 are FRAME_WIDTH_PERCENT of the screen width, clamped between the
 * min and max widths. The min is a frame's natural width at scale 1, so the
 * smallest frames look exactly as before.
 */
export const FRAME_WIDTH_PERCENT = 8;
export const FRAME_MIN_WIDTH = getNaturalFrameWidth(2);
export const FRAME_MAX_WIDTH = 64;

/**
 * Frame scale for a screen width: the clamped frame width relative to its
 * minimum. Everything inside a frame (and the 10th frame's extra width) is
 * multiplied by it, so the contents stay in proportion with the frame.
 */
export function getFrameScale(screenWidth: number): number {
  const frameWidth = Math.min(FRAME_MAX_WIDTH, Math.max(FRAME_MIN_WIDTH, (screenWidth * FRAME_WIDTH_PERCENT) / 100));
  return frameWidth / FRAME_MIN_WIDTH;
}

export const frameColors = {
  background: Palette["grey-50"],
  border: Palette.scarlet,
  delimiter: Palette["scarlet-o"],
  invalidBorder: Palette["ruby-red"],
  disabledBorder: Palette["grey-400"],
  text: Palette["grey-500"],
  score: Palette["yale-blue"],
  error: Palette["ruby-red"],
};

/** Frame styles with every FRAME_LAYOUT size multiplied by `scale`. */
export function createFrameStyles(scale: number) {
  const s = (value: number) => value * scale;
  const L = FRAME_LAYOUT;

  return StyleSheet.create({
    container: {
      alignItems: "center",
      backgroundColor: frameColors.background,
      borderColor: frameColors.border,
      borderWidth: s(L.borderWidth),
      borderRadius: s(L.borderRadius),
      padding: s(L.padding),
      gap: s(L.rowGap),
    },
    frameNumber: {
      color: frameColors.text,
      fontSize: s(L.frameNumberFontSize),
      padding: s(L.frameNumberPadding),
    },
    /** Stretched to the frame's inner width so its top/bottom lines span the whole frame. */
    rollsRow: {
      alignSelf: "stretch",
      flexDirection: "row",
      justifyContent: "center",
      gap: s(L.rollGap),
      paddingHorizontal: s(L.rollsPaddingHorizontal),
      borderTopWidth: s(L.rowDelimiterWidth),
      borderBottomWidth: s(L.rowDelimiterWidth),
      borderColor: frameColors.delimiter,
    },
    roll: {
      color: frameColors.text,
      fontWeight: "500",
      textAlign: "center",
      fontSize: s(L.fontSize),
      minWidth: s(L.rollMinWidth),
    },
    /** Stretches to the roll height (rollsRow's default alignItems is "stretch"). */
    rollDelimiter: {
      width: s(L.rollDelimiterWidth),
      backgroundColor: frameColors.delimiter,
    },
    score: {
      color: frameColors.score,
      fontWeight: "600",
      fontSize: s(L.fontSize),
      minHeight: s(L.scoreMinHeight),
    },
  });
}
