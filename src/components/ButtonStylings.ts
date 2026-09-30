import { StyleSheet } from "react-native";
import type { ButtonSize } from "./Button";
import { Palette } from "./Palette";

export const buttonColors = {
  primary: { background: Palette["blue-600"], label: Palette.white, border: Palette["blue-600"] },
  secondary: { background: Palette["grey-100"], label: Palette["grey-500"], border: Palette["grey-500"] },
  danger: { background: Palette["red-500"], label: Palette.white, border: Palette["red-500"] },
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
