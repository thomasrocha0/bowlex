import { StyleSheet } from "react-native";
import { Palette } from "../Palette";

export const friendRowColors = {
  username: Palette["grey-900"],
  chevron: Palette["grey-400"],
  border: Palette["grey-100"],
  hoverBackground: Palette["pale-sky"],
};

export const CHEVRON_SIZE_RATIO = 0.5;
export const CHEVRON_RIGHT_PADDING = 10;
export const CHEVRON_GAP = 8;

export const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingLeft: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: friendRowColors.border,
  },
  rowHovered: { backgroundColor: friendRowColors.hoverBackground },
  rowPressed: { opacity: 0.2 },
  username: { fontSize: 15, fontWeight: "600", color: friendRowColors.username },
  chevronContainer: {
    position: "absolute",
    top: 0,
    bottom: 0,
    right: CHEVRON_RIGHT_PADDING,
    justifyContent: "center",
  },
});
