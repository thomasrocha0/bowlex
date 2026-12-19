import { StyleSheet } from "react-native";
import type { ButtonSize } from "./Button";
import { Palette } from "./Palette";

export const buttonColors = {
  primary: { background: Palette["yale-blue"], label: Palette.white, border: Palette["yale-blue"] },
  secondary: { background: Palette["pale-sky"], label: Palette["yale-blue"], border: Palette["yale-blue"] },
  danger: { background: Palette["ruby-red"], label: Palette.white, border: Palette["ruby-red"] },
};

export const SIZE_STYLES: Record<ButtonSize, { paddingVertical: number; paddingHorizontal: number; fontSize: number }> = {
  small: { paddingVertical: 6, paddingHorizontal: 12, fontSize: 13 },
  medium: { paddingVertical: 12, paddingHorizontal: 20, fontSize: 15 },
  large: { paddingVertical: 16, paddingHorizontal: 28, fontSize: 17 },
};

export const styles = StyleSheet.create({
  button: {
    borderWidth: 1,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontWeight: "600",
  },
});
