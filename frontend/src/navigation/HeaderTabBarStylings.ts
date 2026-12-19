import { Platform, StyleSheet } from "react-native";
import { Palette } from "../components/Palette";

export const headerTabBarColors = {
  active: Palette["yale-blue"],
  inactive: Palette["grey-500"],
};

export const HEADER_TAB_ICON_SIZE = 20;

export const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    // The header's left slot has no margin of its own (the title slot gets 16).
    marginLeft: 16,
  },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  label: { fontSize: 14, fontWeight: "600" },
  /** Page title shown on the right of the header on desktop. Font sizes mirror React Navigation's own header title. */
  pageTitle: {
    marginRight: 16,
    fontSize: Platform.select({ ios: 17, android: 20, default: 18 }),
  },
});
