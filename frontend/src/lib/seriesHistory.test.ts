import { groupCompleteGamesBySeries } from "./series";
import { buildSeriesHistory, getSeriesHistoryTimeDomain } from "./seriesHistory";
import type { GameWithFrames } from "../types";

const ALL_GUTTER = Array.from({ length: 10 }, () => [0, 0]);
const ONE_STRIKE_THEN_GUTTER = [[10], ...Array.from({ length: 9 }, () => [0, 0])];

function makeGame(id: string, seriesId: string, bowledAt: string, frameRolls: number[][]): GameWithFrames {
  return {
    id,
    profile_id: "profile-1",
    series_id: seriesId,
    game_number: 1,
    created_at: bowledAt,
    series: { bowled_at: bowledAt },
    frames: frameRolls.map((rolls, i) => ({
      id: `${id}-frame-${i}`,
      game_id: id,
      frame_number: i + 1,
      rolls,
      leave: null,
      created_at: bowledAt,
    })),
  };
}

describe("buildSeriesHistory", () => {
  it("returns an empty history when there are no series", () => {
    expect(buildSeriesHistory([], "lifetime")).toEqual([]);
  });

  it("sorts series oldest first and totals each series' games", () => {
    const later = makeGame("g1", "series-2", "2026-02-01T00:00:00Z", ONE_STRIKE_THEN_GUTTER);
    const earlier = makeGame("g2", "series-1", "2026-01-01T00:00:00Z", ALL_GUTTER);

    const groups = groupCompleteGamesBySeries([later, earlier]);
    const history = buildSeriesHistory(groups, "lifetime");
    expect(history.map((p) => p.seriesId)).toEqual(["series-1", "series-2"]);
    expect(history.map((p) => p.score)).toEqual([0, 10]);
  });

  it("sums multiple games within the same series into one point", () => {
    const groups = groupCompleteGamesBySeries([
      makeGame("g1", "series-1", "2026-01-01T00:00:00Z", ALL_GUTTER),
      makeGame("g2", "series-1", "2026-01-01T00:00:00Z", ONE_STRIKE_THEN_GUTTER),
      makeGame("g3", "series-1", "2026-01-01T00:00:00Z", ONE_STRIKE_THEN_GUTTER),
    ]);
    const history = buildSeriesHistory(groups, "lifetime");
    expect(history).toEqual([{ seriesId: "series-1", date: "2026-01-01T00:00:00Z", score: 20 }]);
  });

  it("last5 keeps only the 5 most recent series", () => {
    const games = Array.from({ length: 7 }, (_, i) =>
      makeGame(`g${i}`, `series-${i}`, `2026-01-${String(i + 1).padStart(2, "0")}T00:00:00Z`, ALL_GUTTER)
    );
    const groups = groupCompleteGamesBySeries(games);
    const history = buildSeriesHistory(groups, "last5");
    expect(history).toHaveLength(5);
    expect(history[0].seriesId).toBe("series-2");
    expect(history[4].seriesId).toBe("series-6");
  });

  it("last10 keeps only the 10 most recent series", () => {
    const games = Array.from({ length: 12 }, (_, i) =>
      makeGame(`g${i}`, `series-${i}`, `2026-01-${String(i + 1).padStart(2, "0")}T00:00:00Z`, ALL_GUTTER)
    );
    const groups = groupCompleteGamesBySeries(games);
    const history = buildSeriesHistory(groups, "last10");
    expect(history).toHaveLength(10);
    expect(history[0].seriesId).toBe("series-2");
    expect(history[9].seriesId).toBe("series-11");
  });

  it("lastMonth excludes series older than one month before `now`", () => {
    const groups = groupCompleteGamesBySeries([
      makeGame("g1", "series-1", "2026-06-20T00:00:00Z", ALL_GUTTER),
      makeGame("g2", "series-2", "2026-01-01T00:00:00Z", ALL_GUTTER),
    ]);
    const now = new Date("2026-07-17T00:00:00Z");
    const history = buildSeriesHistory(groups, "lastMonth", now);
    expect(history.map((p) => p.seriesId)).toEqual(["series-1"]);
  });

  it("lastYear excludes series older than one year before `now`", () => {
    const groups = groupCompleteGamesBySeries([
      makeGame("g1", "series-1", "2025-08-01T00:00:00Z", ALL_GUTTER),
      makeGame("g2", "series-2", "2025-01-01T00:00:00Z", ALL_GUTTER),
    ]);
    const now = new Date("2026-07-17T00:00:00Z");
    const history = buildSeriesHistory(groups, "lastYear", now);
    expect(history.map((p) => p.seriesId)).toEqual(["series-1"]);
  });
});

describe("getSeriesHistoryTimeDomain", () => {
  const now = new Date("2026-07-17T00:00:00Z");

  it("returns a one-month-ago start for lastMonth", () => {
    const domain = getSeriesHistoryTimeDomain("lastMonth", now);
    expect(domain).toEqual({ start: new Date("2026-06-17T00:00:00Z"), end: now });
  });

  it("returns a twelve-month-ago start for lastYear", () => {
    const domain = getSeriesHistoryTimeDomain("lastYear", now);
    expect(domain).toEqual({ start: new Date("2025-07-17T00:00:00Z"), end: now });
  });

  it("returns null for count-based timeframes", () => {
    expect(getSeriesHistoryTimeDomain("last5", now)).toBeNull();
    expect(getSeriesHistoryTimeDomain("last10", now)).toBeNull();
    expect(getSeriesHistoryTimeDomain("lifetime", now)).toBeNull();
  });
});
