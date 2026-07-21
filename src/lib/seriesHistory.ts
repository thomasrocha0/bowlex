import { seriesTotal, type SeriesGroup } from "./series";

export type SeriesHistoryTimeframe = "last5" | "last10" | "lastMonth" | "lastYear" | "lifetime";

export const SERIES_HISTORY_TIMEFRAME_OPTIONS: { value: SeriesHistoryTimeframe; label: string }[] = [
  { value: "last5", label: "Last 5 Series" },
  { value: "last10", label: "Last 10 Series" },
  { value: "lastMonth", label: "Last Month" },
  { value: "lastYear", label: "Last Year" },
  { value: "lifetime", label: "Lifetime" },
];

export interface SeriesHistoryPoint {
  seriesId: string;
  date: string;
  score: number;
}

function monthsAgo(from: Date, months: number): Date {
  const date = new Date(from);
  date.setMonth(date.getMonth() - months);
  return date;
}

export interface SeriesHistoryTimeDomain {
  start: Date;
  end: Date;
}

/**
 * The fixed calendar window a timeframe's x-axis should span, or null for
 * timeframes (last5/last10/lifetime) that are bounded by series count rather
 * than a fixed span -- those position points evenly by index instead.
 */
export function getSeriesHistoryTimeDomain(
  timeframe: SeriesHistoryTimeframe,
  now: Date = new Date()
): SeriesHistoryTimeDomain | null {
  switch (timeframe) {
    case "lastMonth":
      return { start: monthsAgo(now, 1), end: now };
    case "lastYear":
      return { start: monthsAgo(now, 12), end: now };
    default:
      return null;
  }
}

/**
 * Series groups within a timeframe, oldest first. Assumes `groups` is
 * already sorted oldest first (as returned by groupCompleteGamesBySeries).
 * Shared by the series history chart and the series stat tiles so both agree
 * on what's in a given timeframe.
 */
export function filterSeriesByTimeframe(
  groups: SeriesGroup[],
  timeframe: SeriesHistoryTimeframe,
  now: Date = new Date()
): SeriesGroup[] {
  switch (timeframe) {
    case "last5":
      return groups.slice(-5);
    case "last10":
      return groups.slice(-10);
    case "lastMonth":
    case "lastYear": {
      const { start } = getSeriesHistoryTimeDomain(timeframe, now)!;
      return groups.filter((group) => new Date(group.bowledAt) >= start);
    }
    case "lifetime":
      return groups;
  }
}

/** Series score-over-time series for the chart, oldest first. */
export function buildSeriesHistory(
  groups: SeriesGroup[],
  timeframe: SeriesHistoryTimeframe,
  now: Date = new Date()
): SeriesHistoryPoint[] {
  return filterSeriesByTimeframe(groups, timeframe, now).map((group) => ({
    seriesId: group.seriesId,
    date: group.bowledAt,
    score: seriesTotal(group),
  }));
}
