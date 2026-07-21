import { calculateGameScore } from "./scoring";
import { sortedRolls, type StatUnit } from "./stats";
import type { GameWithFrames } from "../types";

export interface SeriesGroup {
  seriesId: string;
  bowledAt: string;
  games: GameWithFrames[];
}

function bowledAt(game: GameWithFrames): string {
  return game.series?.bowled_at ?? game.created_at;
}

/**
 * Groups complete games (10 frames — mirrors calculateStats' "10 frames or it
 * didn't happen" rule) by series, oldest series first. Games missing a
 * series relation (RLS edge case) are skipped, since a series total can't be
 * computed without knowing which games belong together.
 */
export function groupCompleteGamesBySeries(games: GameWithFrames[]): SeriesGroup[] {
  const complete = games.filter((game) => game.frames.length === 10 && game.series);

  const groups = new Map<string, SeriesGroup>();
  for (const game of complete) {
    const existing = groups.get(game.series_id);
    if (existing) {
      existing.games.push(game);
    } else {
      groups.set(game.series_id, { seriesId: game.series_id, bowledAt: bowledAt(game), games: [game] });
    }
  }

  return Array.from(groups.values()).sort((a, b) => a.bowledAt.localeCompare(b.bowledAt));
}

/** A series' total score — the sum of its games' scores. */
export function seriesTotal(group: SeriesGroup): number {
  return group.games.reduce((sum, game) => sum + calculateGameScore(sortedRolls(game)), 0);
}

/** Builds one StatUnit per series, scored by seriesTotal. */
export function seriesStatUnits(groups: SeriesGroup[]): StatUnit[] {
  return groups.map((group) => ({
    score: seriesTotal(group),
    frames: group.games.flatMap(sortedRolls),
  }));
}
