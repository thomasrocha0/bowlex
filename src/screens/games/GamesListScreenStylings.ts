import { StyleSheet } from "react-native";
import { Palette } from "../../components/Palette";

export const gamesListScreenColors = {
  loadingIndicator: Palette["grey-500"],
};

export const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Palette["grey-50"], padding: 16, gap: 16 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between"},
  title: { fontSize: 20, fontWeight: "600" },
  loading: { marginTop: 32 },
  emptyMessage: { textAlign: "center", marginTop: 32, color: Palette["grey-500"] },
});
