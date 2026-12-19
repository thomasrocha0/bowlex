import { StyleSheet } from "react-native";
import { Palette } from "../Palette";

export const searchBarColors = {
  border: Palette["grey-300"],
  text: Palette["grey-800"],
  placeholder: Palette["grey-500"],
  background: Palette.white,
};

export const styles = StyleSheet.create({
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: searchBarColors.border,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    color: searchBarColors.text,
    backgroundColor: searchBarColors.background,
  },
});
