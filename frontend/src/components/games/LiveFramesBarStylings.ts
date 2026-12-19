import { StyleSheet } from "react-native";
import { Palette } from "../Palette";

export const styles = StyleSheet.create({
  container: { alignSelf: "stretch", minHeight: 64, justifyContent: "center" },
  row: { flexDirection: "row" },
  frame: { gap: 3 },
  framePressed: { opacity: 0.6 },
  indicator: { height: 3, borderRadius: 2 },
  indicatorActive: { backgroundColor: Palette["yale-blue"] },
});
