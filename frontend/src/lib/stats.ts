import { calculateGameScore, isSpare, isStrike } from "./scoring";
import type { GameWithFrames } from "../types";

export interface StatsSummary {
  average: number;
  high: number;
  averagePins: number;
  strikePercentage: number;
  sparePercentage: number;
  openFramePercentage: number;
}

/** One scored unit stats are averaged/maxed over — a single game, or a whole series. */
export interface StatUnit {
  score: number;
  frames: number[][];
}

const EMPTY_STATS: StatsSummary = {
  average: 0,
  high: 0,
  averagePins: 0,
  strikePercentage: 0,
  sparePercentage: 0,
  openFramePercentage: 0,
};

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function framePinfall(rolls: number[]): number {
  return isStrike(rolls, 0) ? 10 : (rolls[0] ?? 0) + (rolls[1] ?? 0);
}

export function sortedRolls(game: GameWithFrames): number[][] {
  return [...game.frames].sort((a, b) => a.frame_number - b.frame_number).map((frame) => frame.rolls);
}

/**
 * Aggregates scored units (games or series) into the headline stats shown on
 * the stats screen. Strike/spare/open-frame classification mirrors the
 * per-frame logic in the get_friend_stats Postgres function, so the owner's
 * own view and a friend's view agree on how each stat is defined.
 */
export function calculateStats(units: StatUnit[]): StatsSummary {
  if (units.length === 0) return EMPTY_STATS;

  const allFrames = units.flatMap((unit) => unit.frames);
  const strikeCount = allFrames.filter((rolls) => isStrike(rolls, 0)).length;
  const spareCount = allFrames.filter((rolls) => isSpare(rolls, 0)).length;
  const openCount = allFrames.length - strikeCount - spareCount;
  const totalPins = allFrames.reduce((sum, rolls) => sum + framePinfall(rolls), 0);

  return {
    average: round1(units.reduce((sum, unit) => sum + unit.score, 0) / units.length),
    high: Math.max(...units.map((unit) => unit.score)),
    averagePins: round1(totalPins / allFrames.length),
    strikePercentage: round1((100 * strikeCount) / allFrames.length),
    sparePercentage: round1((100 * spareCount) / allFrames.length),
    openFramePercentage: round1((100 * openCount) / allFrames.length),
  };
}

/** Builds one StatUnit per complete game (10 frames) — an in-progress game has no final score yet. */
export function gameStatUnits(games: GameWithFrames[]): StatUnit[] {
  return games
    .filter((game) => game.frames.length === 10)
    .map((game) => {
      const frames = sortedRolls(game);
      return { score: calculateGameScore(frames), frames };
    });
}
