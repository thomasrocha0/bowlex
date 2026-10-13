import { StyleSheet } from "react-native";
import { Palette } from "./Palette";

export const infoPopoverColors = {
  icon: Palette["red-500"],
  background: Palette.white,
  border: Palette["red-500"],
  text: Palette["grey-800"],
};

export const ICON_SIZE = 20;
export const POPOVER_WIDTH = 220;
/** Space between the bottom of the icon and the top of the panel. */
export const POPOVER_GAP = 4;
/** Minimum distance kept between the panel and the screen's left/right edges. */
export const SCREEN_MARGIN = 8;

export const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
  },
  popover: {
    position: "absolute",
    width: POPOVER_WIDTH,
    padding: 10,
    gap: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: infoPopoverColors.border,
    backgroundColor: infoPopoverColors.background,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 10,
  },
  message: {
    fontSize: 12,
    color: infoPopoverColors.text,
  },
});
