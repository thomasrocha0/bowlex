import { StyleSheet } from "react-native";
import { Palette } from "../Palette";

export const friendRowColors = {
  username: Palette["grey-900"],
  chevron: Palette["grey-400"],
  border: Palette["grey-100"],
};

export const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: friendRowColors.border,
  },
  username: { fontSize: 15, fontWeight: "600", color: friendRowColors.username },
  chevron: { fontSize: 18, color: friendRowColors.chevron },
});
