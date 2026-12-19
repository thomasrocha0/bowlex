import { StyleSheet } from "react-native";
import { Palette } from "../../components/Palette";

export const gamesListScreenColors = {
  loadingIndicator: Palette["grey-500"],
};

export const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Palette["grey-50"], gap: 16, paddingTop: 16 },
  title: { fontSize: 20, fontWeight: "600" },
  loading: { marginTop: 32 },
});
