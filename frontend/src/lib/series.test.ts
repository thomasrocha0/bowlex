import { groupCompleteGamesBySeries, seriesStatUnits, seriesTotal } from "./series";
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

describe("groupCompleteGamesBySeries", () => {
  it("returns an empty list when there are no games", () => {
    expect(groupCompleteGamesBySeries([])).toEqual([]);
  });

  it("excludes in-progress games that don't have all 10 frames", () => {
    const incomplete = makeGame("g1", "series-1", "2026-01-01T00:00:00Z", [[10], [3, 4]]);
    expect(groupCompleteGamesBySeries([incomplete])).toEqual([]);
  });

  it("excludes games missing a series relation", () => {
    const game = makeGame("g1", "series-1", "2026-01-01T00:00:00Z", ALL_GUTTER);
    game.series = null;
    expect(groupCompleteGamesBySeries([game])).toEqual([]);
  });

  it("groups games sharing a series_id into one group", () => {
    const g1 = makeGame("g1", "series-1", "2026-01-01T00:00:00Z", ALL_GUTTER);
    const g2 = makeGame("g2", "series-1", "2026-01-01T00:00:00Z", ALL_GUTTER);
    const g3 = makeGame("g3", "series-1", "2026-01-01T00:00:00Z", ALL_GUTTER);

    const groups = groupCompleteGamesBySeries([g1, g2, g3]);
    expect(groups).toHaveLength(1);
    expect(groups[0].seriesId).toBe("series-1");
    expect(groups[0].games.map((g) => g.id).sort()).toEqual(["g1", "g2", "g3"]);
  });

  it("sorts groups oldest first regardless of input order", () => {
    const later = makeGame("g1", "series-2", "2026-02-01T00:00:00Z", ALL_GUTTER);
    const earlier = makeGame("g2", "series-1", "2026-01-01T00:00:00Z", ALL_GUTTER);

    const groups = groupCompleteGamesBySeries([later, earlier]);
    expect(groups.map((group) => group.seriesId)).toEqual(["series-1", "series-2"]);
  });
});

describe("seriesTotal", () => {
  it("sums the scores of every game in the series", () => {
    const gutterGame = makeGame("g1", "series-1", "2026-01-01T00:00:00Z", ALL_GUTTER); // score 0
    const strikeGame = makeGame("g2", "series-1", "2026-01-01T00:00:00Z", ONE_STRIKE_THEN_GUTTER); // score 10

    const [group] = groupCompleteGamesBySeries([gutterGame, strikeGame]);
    expect(seriesTotal(group)).toBe(10);
  });
});

describe("seriesStatUnits", () => {
  it("scores each unit by seriesTotal and pools all of the series' frames", () => {
    const gutterGame = makeGame("g1", "series-1", "2026-01-01T00:00:00Z", ALL_GUTTER);
    const strikeGame = makeGame("g2", "series-1", "2026-01-01T00:00:00Z", ONE_STRIKE_THEN_GUTTER);

    const groups = groupCompleteGamesBySeries([gutterGame, strikeGame]);
    const units = seriesStatUnits(groups);

    expect(units).toHaveLength(1);
    expect(units[0].score).toBe(10);
    expect(units[0].frames).toHaveLength(20);
  });
});
