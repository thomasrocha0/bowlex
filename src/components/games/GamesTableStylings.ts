import { StyleSheet } from "react-native";
import { Palette } from "../Palette";

export const gamesTableColors = {
  fontInactive: Palette["grey-500"],
  fontActive: Palette["white"],
  score: Palette["blue-600"],
  date: Palette["grey-500"],
  rowBorder: Palette["grey-100"],
  empty: Palette["grey-500"],
  backgroundActive: Palette["blue-600"],
  backgroundInactive: Palette["grey-200"],
  menuBackground: Palette["white"],
};

export const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    gap: 8,
  },
  sortRow: {
    flexDirection: "row",
    justifyContent: "flex-start",
  },
  sortTrigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: gamesTableColors.backgroundInactive,
  },
  sortTriggerLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: gamesTableColors.fontInactive,
  },
  sortTriggerChevron: {
    fontSize: 10,
    color: gamesTableColors.fontInactive,
  },
  sortBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
  },
  sortMenu: {
    position: "absolute",
    top: 40,
    left: 0,
    zIndex: 20,
    minWidth: 150,
    borderRadius: 8,
    backgroundColor: gamesTableColors.menuBackground,
    borderWidth: 1,
    borderColor: gamesTableColors.rowBorder,
    paddingVertical: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  sortMenuItem: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  sortMenuItemLabel: {
    fontSize: 13,
    color: gamesTableColors.fontInactive,
  },
  sortMenuItemLabelActive: {
    color: gamesTableColors.backgroundActive,
    fontWeight: "700",
  },
  list: { flex: 1 },
  listContent: { gap: 12, paddingBottom: 24 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    borderBottomWidth: 0.1,
    borderBottomColor: gamesTableColors.rowBorder,
    paddingBottom: 12,
  },
  rowMeta: { width: 45, alignItems: "center", gap: 2 },
  score: { fontSize: 18, fontWeight: "700", color: gamesTableColors.score },
  date: { fontSize: 9, color: gamesTableColors.date },
  empty: { color: gamesTableColors.empty, textAlign: "center", marginTop: 24 },
});
