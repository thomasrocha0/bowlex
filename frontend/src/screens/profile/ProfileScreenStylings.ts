import { StyleSheet } from "react-native";
import { Palette } from "../../components/Palette";

export const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  title: { fontSize: 20, fontWeight: "600" },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    width: "100%",
    maxWidth: 400,
    paddingHorizontal: 16,
  },
  settingLabel: { fontSize: 16, color: Palette["grey-800"], flexShrink: 1 },
  errorText: { color: Palette["ruby-red"] },
  button: {
    backgroundColor: Palette["ruby-red"],
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  buttonText: { color: Palette.white, fontWeight: "600" },
});
