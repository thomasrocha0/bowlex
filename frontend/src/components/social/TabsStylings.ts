import { StyleSheet } from "react-native";
import { Palette } from "../Palette";

export const tabsColors = {
  fontActive: Palette.white,
  fontInactive: Palette["grey-500"],
  backgroundActive: Palette["blue-600"],
  backgroundInactive: Palette["grey-200"],
};

export const styles = StyleSheet.create({
  container: { flexDirection: "row", gap: 8 },
  tab: { 
    borderRadius: 8, 
    paddingVertical: 6, 
    paddingHorizontal: 12, 
    height: 36,
    justifyContent: "center"
  },
  label: { fontSize: 13, fontWeight: "700" },
});
