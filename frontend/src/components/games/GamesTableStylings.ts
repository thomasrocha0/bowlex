import { StyleSheet } from "react-native";
import { Palette } from "../Palette";

export const gamesTableColors = {
  fontInactive: Palette["yale-blue"],
  fontActive: Palette["white"],
  score: Palette["yale-blue"],
  date: Palette["grey-500"],
  rowBorder: Palette["grey-100"],
  empty: Palette["grey-500"],
  backgroundActive: Palette["yale-blue"],
  backgroundInactive: Palette["pale-sky"],
  menuBackground: Palette["white"],
};

export const TABLE_MAX_WIDTH = 1000;

/** Sizes of a game's score and date at scale 1; multiplied by the same scale as the frames. */
const META_LAYOUT = {
  rowMetaWidth: 45,
  rowMetaGap: 2,
  scoreFontSize: 18,
  dateFontSize: 9,
  stackedDateFontSize: 12,
} as const;

/** Score and date styles, scaled alongside the frames (same scale as getFrameScale). */
export function createGameMetaStyles(scale: number) {
  const s = (value: number) => value * scale;
  return StyleSheet.create({
    rowMeta: { width: s(META_LAYOUT.rowMetaWidth), alignItems: "center", gap: s(META_LAYOUT.rowMetaGap) },
    score: { fontSize: s(META_LAYOUT.scoreFontSize), fontWeight: "700", color: gamesTableColors.score },
    date: { fontSize: s(META_LAYOUT.dateFontSize), color: gamesTableColors.date },
    stackedDate: { fontSize: s(META_LAYOUT.stackedDateFontSize), color: gamesTableColors.date },
  });
}

export const styles = StyleSheet.create({
  /** Full width up to TABLE_MAX_WIDTH, centered. width: "100%" stops alignSelf: "center" from shrinking it to its content. */
  container: {
    flex: 1,
    gap: 8,
    width: "100%",
    maxWidth: TABLE_MAX_WIDTH,
    alignSelf: "center",
  },
  /** Mobile only: the screen has no side padding there, so the table insets itself slightly. */
  containerMobile: { paddingHorizontal: "2%" },
  /** Between mobile and ScreenLayout's 10% margins. */
  containerTablet: { paddingHorizontal: 16 },
  sortRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  actions: { flexDirection: "row", gap: 8 },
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
    gap: 8,
    borderBottomWidth: 0.1,
    borderBottomColor: gamesTableColors.rowBorder,
    paddingBottom: 12,
  },
  stackedRow: {
    gap: 6,
    borderBottomWidth: 0.1,
    borderBottomColor: gamesTableColors.rowBorder,
    paddingBottom: 12,
  },
  /** Lets the game's horizontal scroller shrink to the row instead of widening the row (and the table). */
  gameScroll: { flex: 1 },
  /** Centers the game when it's narrower than the row; scrolls sideways when it's wider. */
  centeredGame: { flexGrow: 1, justifyContent: "center" },
  stackedMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  empty: { color: gamesTableColors.empty, textAlign: "center", marginTop: 24 },
});
