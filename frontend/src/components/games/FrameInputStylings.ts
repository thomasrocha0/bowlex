import { StyleSheet } from "react-native";
import { frameColors } from "./FrameDisplayStylings";

/** Unscaled box/text sizes; FrameInput multiplies these by its `scale` prop. */
export const BASE_SIZES = { box: 30, font: 15, scoreFont: 12 };
export const BOX_GAP = 2;

export const styles = StyleSheet.create({
  container: { 
    alignItems: "center", 
    gap: 2,
    borderWidth: 1,
    borderColor: frameColors.border,
    padding: 2,
    borderRadius: 6,
  },
  // The inline minWidth then excludes border/padding, matching the content it was computed from.
  containerContentBox: { boxSizing: "content-box" },
  // Thicker border; padding shrinks by the same amount so the frame doesn't shift.
  containerHighlighted: {
    borderColor: frameColors.error,
    borderWidth: 2,
    padding: 1,
  },
  frameNumber: { fontSize: 10, color: frameColors.text },
  boxesRow: { 
    flexDirection: "row", 
    gap: BOX_GAP,
  },
  box: {
    borderWidth: 1,
    borderRadius: 6,
    textAlign: "center",
    padding: 0,
    color: frameColors.text,
  },
  score: { color: frameColors.score, fontWeight: "600", minHeight: 14 },
  error: { color: frameColors.error, fontSize: 9, maxWidth: 70, textAlign: "center" },
  errorHidden: { opacity: 0 },
});
