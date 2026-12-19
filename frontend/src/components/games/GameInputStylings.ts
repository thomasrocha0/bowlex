import { StyleSheet } from "react-native";
import { Palette } from "../Palette";

export const gameColors = {
  background: Palette["white"],
  border: Palette["grey-500"],
  label: Palette["grey-500"],
  totalScore: Palette["yale-blue"],
};

export const styles = StyleSheet.create({
  container: {
    backgroundColor: gameColors.background,
    borderRadius: 12,
    padding: 12,
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 4, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap", flexShrink: 1 },
  trackLeaves: { flexDirection: "row", alignItems: "center", gap: 6, marginLeft: 6 },
  trackLeavesLabel: { fontSize: 13, color: gameColors.label },
  gameLabel: { fontSize: 15, fontWeight: "600", color: gameColors.label },
  totalScore: { fontSize: 18, fontWeight: "700", color: gameColors.totalScore },
  framesRow: { flexDirection: "row", gap: 6 },
});
