import { StyleSheet } from "react-native";
import { Palette } from "../../components/Palette";

export const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  title: { fontSize: 20, fontWeight: "600" },
  button: {
    backgroundColor: Palette["ruby-red"],
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  buttonText: { color: Palette.white, fontWeight: "600" },
});
