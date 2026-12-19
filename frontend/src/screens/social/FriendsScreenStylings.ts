import { StyleSheet } from "react-native";
import { Palette } from "../../components/Palette";
import { friendsTableColors } from "../../components/social/FriendsTableStylings";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette["grey-50"],
    padding: 16,
    gap: 12,
  },
  searchWrapper: { 
    zIndex: 20, 
    flexDirection: "row" , 
    gap: 12, 
    alignItems: "center" 
  },
  searchLabel: {
    fontSize: 14,
    fontWeight: "700",
    width: 90,
    color: Palette["grey-700"],
  },
  searchOverlay: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    marginTop: 4,
    maxHeight: 280,
    zIndex: 20,
    elevation: 6,
    backgroundColor: friendsTableColors.background,
    borderColor: friendsTableColors.border,
    borderWidth: 1,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  tabsRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  tabsColumn: { gap: 8 },
  pendingTables: { flex: 1, gap: 12 },
  tableSection: { flex: 1, gap: 8, minHeight: 0 },
  tableTitle: { fontSize: 14, fontWeight: "700", color: Palette["grey-700"] },
});
