import { StyleSheet } from "react-native";
import { Palette } from "../Palette";

export const friendsTableColors = {
  empty: Palette["grey-500"],
  background: Palette["white"],
  border: Palette["grey-100"],
};

export const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    backgroundColor: friendsTableColors.background,
    borderColor: friendsTableColors.border,
    borderWidth: 1,
    borderRadius: 8,
    overflow: "hidden",
  },
  empty: {
    color: friendsTableColors.empty,
    textAlign: "center",
    marginTop: 24,
  },
});
