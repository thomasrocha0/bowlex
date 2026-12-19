import { Platform, StyleSheet, type ViewStyle } from "react-native";
import { frameColors } from "./FrameDisplayStylings";

const BASE_PIN_SIZE = 20;
const BASE_GAP = 3;

export function pinLeaveSizes(scale: number) {
  return { pinSize: BASE_PIN_SIZE * scale, gap: BASE_GAP * scale };
}

/** Width of the widest (4-pin) row. */
export function pinLeaveRackWidth(scale: number) {
  const { pinSize, gap } = pinLeaveSizes(scale);
  return 4 * pinSize + 3 * gap;
}

export const styles = StyleSheet.create({
  rack: {
    alignItems: "center",
    // Web: keep a drag from scrolling the page or selecting text instead of painting pins.
    ...Platform.select<ViewStyle>({ web: { touchAction: "none", userSelect: "none" } as ViewStyle }),
  },
  row: { flexDirection: "row" },
  pin: {
    borderWidth: 1,
    borderColor: frameColors.border,
    backgroundColor: frameColors.background,
  },
  pinDisabled: { backgroundColor: frameColors.disabledBorder },
  pinSelected: { backgroundColor: frameColors.border },
});
