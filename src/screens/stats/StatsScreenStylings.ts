import { Dimensions, StyleSheet } from "react-native";
import { Palette } from "../../components/Palette";
import { createHorizontalScrollStyles } from "../../components/HorizontalScrollStylings";

const TILE_GAP = Dimensions.get("window").width * 0.05;
export const scrollStyles = createHorizontalScrollStyles(TILE_GAP);

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette["grey-50"],
  },
  container: {
    flexDirection: "column",
    justifyContent: "flex-start",
    flexWrap: "wrap",
    gap: 10,
    paddingVertical: 20,
  },
  tileContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 20,
  },
  chartContainer: {
    alignItems: "center",
    paddingHorizontal: 10,
  },
  title: { fontSize: 20, fontWeight: "600" },
  tileScroll: {
    marginTop: 20,
  },
});
