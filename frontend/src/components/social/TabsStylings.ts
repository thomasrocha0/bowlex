import { StyleSheet } from "react-native";
import { Palette } from "../Palette";

export const tabsColors = {
  fontActive: Palette.white,
  fontInactive: Palette["yale-blue"],
  backgroundActive: Palette["yale-blue"],
  backgroundInactive: Palette["pale-sky"],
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
