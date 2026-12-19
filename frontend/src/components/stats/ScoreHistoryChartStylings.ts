import { StyleSheet } from "react-native";
import { Palette } from "../Palette";

export const scoreHistoryChartColors = {
  background: Palette["grey-50"],
  border: Palette["grey-500"],
  title: Palette["grey-800"],
  line: Palette["yale-blue"],
  point: Palette["yale-blue"],
  pointFill: Palette["grey-50"],
  minorPoint: Palette["grey-400"],
  gridLine: Palette["grey-200"],
  gridLabel: Palette["grey-500"],
  empty: Palette["grey-500"],
  tooltipBackground: Palette["grey-900"],
  tooltipText: Palette["white"],
  triggerBackground: Palette["pale-sky"],
  triggerLabel: Palette["yale-blue"],
  menuBackground: Palette["white"],
  menuItemLabel: Palette["grey-500"],
  menuItemLabelActive: Palette["yale-blue"],
};

export const MIN_CHART_WIDTH = 220;
export const CHART_HEIGHT = 220;
export const CHART_PADDING = { top: 16, right: 12, bottom: 24, left: 34 };
export const INNER_HEIGHT = CHART_HEIGHT - CHART_PADDING.top - CHART_PADDING.bottom;
export const HIT_TARGET_SIZE = 24;
export const TOOLTIP_WIDTH = 100;
export const TOOLTIP_HEIGHT = 42;

export const styles = StyleSheet.create({
  container: {
    backgroundColor: scoreHistoryChartColors.background,
    borderColor: scoreHistoryChartColors.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    zIndex: 20,
  },
  title: {
    fontSize: 15,
    fontWeight: "700",
    color: scoreHistoryChartColors.title,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    color: scoreHistoryChartColors.empty,
    fontSize: 13,
  },
  hitTarget: {
    position: "absolute",
    width: HIT_TARGET_SIZE,
    height: HIT_TARGET_SIZE,
  },
  tooltip: {
    position: "absolute",
    width: TOOLTIP_WIDTH,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: scoreHistoryChartColors.tooltipBackground,
    alignItems: "center",
  },
  tooltipScore: {
    fontSize: 14,
    fontWeight: "700",
    color: scoreHistoryChartColors.tooltipText,
  },
  tooltipDate: {
    fontSize: 10,
    color: scoreHistoryChartColors.tooltipText,
  },
});
