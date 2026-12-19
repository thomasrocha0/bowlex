import { StyleSheet } from "react-native";
import { Palette } from "../../components/Palette";

export const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 12 },
  title: { fontSize: 20, fontWeight: "600", marginBottom: 12 },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: Palette["grey-200"],
    borderRadius: 8,
    padding: 12,
  },
  button: {
    width: "100%",
    backgroundColor: Palette["yale-blue"],
    borderRadius: 8,
    padding: 14,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: { color: Palette.white, fontWeight: "600" },
  link: { color: Palette.teal, marginTop: 8 },
  error: { color: Palette["ruby-red"], alignSelf: "flex-start" },
});
