import { StyleSheet } from "react-native";
import { frameColors } from "./FrameDisplayStylings";
import { pinLeaveRackWidth } from "./PinLeaveInputStylings";

/** Unscaled box/text sizes; FrameInput multiplies these by its `scale` prop. */
export const BASE_SIZES = {
  box: 30,
  font: 15,
  scoreFont: 12,
  frameNumberFont: 12.5,
  scoreMinHeight: 17.5,
  errorFont: 11.25,
  errorMaxWidth: 87.5,
};
export const BOX_GAP = 2;
/** Border + padding on each side of the container, which don't scale. */
const CONTAINER_INSET = 3;
/** Height of a frame's content at scale 1 (number, boxes, score, error line and the gaps between), with headroom for line heights. */
const CONTENT_HEIGHT = 92;

/** Content width of a frame: room for the pin rack and its most boxes, whether or not they're showing. */
export function frameInputContentWidth(frameNumber: number, scale: number): number {
  const maxBoxCount = frameNumber === 10 ? 3 : 2;
  return Math.max(pinLeaveRackWidth(scale), maxBoxCount * BASE_SIZES.box * scale + (maxBoxCount - 1) * BOX_GAP);
}

/** Largest scale at which a frame fits inside width x height. */
export function frameInputScaleToFit(frameNumber: number, width: number, height: number): number {
  const maxBoxCount = frameNumber === 10 ? 3 : 2;
  const widthAtScale1 = Math.max(pinLeaveRackWidth(1), maxBoxCount * BASE_SIZES.box);
  const byWidth = (width - 2 * CONTAINER_INSET - (maxBoxCount - 1) * BOX_GAP) / widthAtScale1;
  const byHeight = (height - 2 * CONTAINER_INSET) / CONTENT_HEIGHT;
  return Math.max(0, Math.min(byWidth, byHeight));
}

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
  frameNumber: { color: frameColors.text },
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
  score: { color: frameColors.score, fontWeight: "600" },
  error: { color: frameColors.error, textAlign: "center" },
  errorHidden: { opacity: 0 },
});
