import { StyleSheet } from "react-native";
import { Palette } from "../../components/Palette";

export const gamesListScreenColors = {
  loadingIndicator: Palette["grey-500"],
};

export const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Palette["grey-50"], padding: 16, gap: 16 },
  // Side insets per screen size (tablet keeps the 16 above). Padding rather than
  // margin so the background still reaches the screen edges. The "Games" header
  // is rendered by the navigator, outside this container, so it stays full width.
  containerMobile: { paddingHorizontal: 0 },
  containerDesktop: { paddingHorizontal: "10%" },
  title: { fontSize: 20, fontWeight: "600" },
  loading: { marginTop: 32 },
});
