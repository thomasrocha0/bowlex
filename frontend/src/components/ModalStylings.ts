import { StyleSheet } from "react-native";
import { Palette } from "./Palette";

export const modalColors = {
  backdrop: "rgba(0, 0, 0, 0.5)",
  cardBackground: Palette.white,
  title: Palette["grey-500"],
  close: Palette.teal,
};

export const styles = StyleSheet.create({
  keyboardAvoiding: {
    flex: 1,
  },
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: modalColors.backdrop,
  },
  card: {
    maxHeight: "85%",
    backgroundColor: modalColors.cardBackground,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
  },
  backdropFloating: {
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  cardFloating: {
    width: "100%",
    maxWidth: 960,
    borderRadius: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  // Overlays the header so it centers on the card regardless of the title's and Close's widths.
  headerCenter: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    pointerEvents: "box-none",
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: "600",
    color: modalColors.title,
  },
  close: {
    fontSize: 15,
    fontWeight: "600",
    color: modalColors.close,
  },
});
