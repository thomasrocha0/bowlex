import { StyleSheet } from "react-native";
import { Palette } from "./Palette";

export const statTileColors = {
  value: Palette["blue-600"],
  label: Palette["grey-500"],
  background: Palette["grey-50"],
  border: Palette["red-500"],
};

export const styles = StyleSheet.create({
  container: {
    alignSelf: "flex-start",
    backgroundColor: statTileColors.background,
    borderColor: statTileColors.border,
    borderWidth: 2,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 8,
    gap: 4,
    width: 120
  },
  value: {
    minWidth: 80,
    fontSize: 28,
    fontWeight: "700",
    color: statTileColors.value,
    textAlign: "left",
  },
  label: {
    alignSelf: "flex-end",
    maxWidth: 180,
    fontSize: 11,
    fontWeight: "300",
    color: statTileColors.label,
    paddingHorizontal: 8,
  },
});
