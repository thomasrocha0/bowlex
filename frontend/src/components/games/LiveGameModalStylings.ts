import { StyleSheet } from "react-native";
import { Palette } from "../Palette";

export const liveGameColors = {
  arrow: Palette["yale-blue"],
  arrowDisabled: Palette["grey-300"],
};

export const styles = StyleSheet.create({
  card: { height: "85%", backgroundColor: Palette["grey-50"] },
  body: { flex: 1, gap: 12 },
  statusRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  trackLeaves: { flexDirection: "row", alignItems: "center", gap: 6 },
  trackLeavesLabel: { fontSize: 13, color: Palette["grey-500"] },
  score: { fontSize: 18, fontWeight: "700", color: Palette["yale-blue"] },
  carousel: { flex: 1, flexDirection: "row", alignItems: "center", gap: 4 },
  arrow: { padding: 4, justifyContent: "center", alignItems: "center" },
  // Hidden but still taking its space, so the slide doesn't shift sideways.
  arrowHidden: { opacity: 0 },
  slide: { flex: 1, alignSelf: "stretch", gap: 8 },
  stepTitle: { fontSize: 16, fontWeight: "600", color: Palette["grey-600"], textAlign: "center" },
  stage: { flex: 1, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  messageArea: { minHeight: 40, justifyContent: "center" },
  message: { fontSize: 14, color: Palette["grey-600"], textAlign: "center" },
  messageError: { color: Palette["ruby-red"] },
  complete: { alignItems: "center", gap: 12 },
  completeScore: { fontSize: 48, fontWeight: "700", color: Palette["yale-blue"] },
  error: { color: Palette["ruby-red"], textAlign: "center" },
  barSection: {
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette["grey-400"],
  },
});
