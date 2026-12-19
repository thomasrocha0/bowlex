import { StyleSheet } from "react-native";
import { Palette } from "../Palette";

export const manageFriendModalColors = {
  error: Palette["red-500"],
};

export const styles = StyleSheet.create({
  content: { gap: 12 },
  error: { color: manageFriendModalColors.error },
});
