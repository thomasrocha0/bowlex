import { StyleSheet } from "react-native";
import { gameColors } from "./GameInputStylings";

export const styles = StyleSheet.create({
  container: { gap: 4 },
  gameLabel: { fontSize: 12, fontWeight: "600", color: gameColors.label },
  framesRow: { 
    flexDirection: "row", 
    gap: 4
  },
});
