import { StyleSheet } from "react-native";
import { scoreHistoryChartColors } from "./ScoreHistoryChartStylings";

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
