import { StyleSheet } from "react-native";
import { Palette } from "../Palette";

export const frameColors = {
  background: Palette["grey-50"],
  border: Palette.scarlet,
  invalidBorder: Palette["ruby-red"],
  disabledBorder: Palette["grey-400"],
  text: Palette["grey-500"],
  score: Palette["yale-blue"],
  error: Palette["ruby-red"],
  delimiterColor: Palette["scarlet-o"]
};

export const styles = StyleSheet.create({
  container: { 
    alignItems: "center", 
    gap: 0,
    backgroundColor: frameColors.background,
    borderColor: frameColors.border,
    borderWidth: 1,
    padding: 2,
    borderRadius: 4,
  },
  frameNumber: { fontSize: 9, color: frameColors.text },
  boxesRow: { 
    flexDirection: "row", 
    gap: 3, 
    paddingHorizontal: 2,
    borderTopColor: frameColors.delimiterColor,
    borderTopWidth: 1,
    borderBottomColor: frameColors.delimiterColor,
    borderBottomWidth: 1,
  },
  box: {
    borderRadius: 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: frameColors.background,
    width: 10,
    height: 20,
    fontSize: 12,
  },
  delimiter: {
    width: 1,
    backgroundColor: frameColors.delimiterColor,
  },
  boxText: { color: frameColors.text, fontWeight: "500" },
  score: { color: frameColors.score, fontWeight: "600", minHeight: 13 },
});
