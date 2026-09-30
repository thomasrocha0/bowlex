import { StyleSheet } from "react-native";
import { Palette } from "./Palette";

export const modalColors = {
  backdrop: "rgba(0, 0, 0, 0.5)",
  cardBackground: Palette.white,
  title: Palette["grey-500"],
  close: Palette["blue-600"],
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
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
