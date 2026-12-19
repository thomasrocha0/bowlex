import { StyleSheet } from "react-native";
import { gameColors } from "./GameInputStylings";

export const styles = StyleSheet.create({
  gameLabel: { fontSize: 12, fontWeight: "600", color: gameColors.label },
  /** gap is set inline from FRAME_LAYOUT.frameGap so it scales with the frames. */
  framesRow: {
    flexDirection: "row",
  },
});
