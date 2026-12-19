import { z } from "zod";
import { unwrap } from "../lib/db.js";
import type { Db } from "../lib/supabase.js";

const roll = z.number().int().min(0).max(10);
const rolls = z.array(roll).min(1).max(3);
// Bit (n - 1) set = pin n left standing after the first roll.
const leaveMask = z.number().int().min(0).max(1023);
// A bare rolls array is still accepted and saved with an untracked (null) leave.
const frame = z.union([rolls, z.object({ rolls, leave: leaveMask.nullable() }).strict()]);

/**
 * Shape check only. The database re-validates every roll and leave against the
 * full bowling rules, so the rules aren't duplicated here.
 */
export const createSeriesSchema = z.object({
  bowledAt: z.iso.datetime({ offset: true }),
  leagueId: z.uuid().optional(),
  games: z.array(z.array(frame).length(10)).min(1).max(10),
});
export type CreateSeriesInput = z.infer<typeof createSeriesSchema>;

export async function listGames(db: Db, profileId: string) {
  return unwrap(
    await db
      .from("games")
      .select("*, frames(*), series(bowled_at)")
      .eq("profile_id", profileId)
      .order("created_at", { ascending: false }),
  );
}

export async function getGame(db: Db, gameId: string) {
  return unwrap(await db.from("games").select("*, frames(*), series(bowled_at)").eq("id", gameId).single());
}

/** Inserts the series, its games and their frames in one transaction. Ownership comes from auth.uid(). */
export async function createSeriesWithGames(db: Db, { bowledAt, leagueId, games }: CreateSeriesInput) {
  return unwrap(
    await db.rpc("create_series_with_games", {
      p_bowled_at: bowledAt,
      p_games: games,
      ...(leagueId ? { p_league_id: leagueId } : {}),
    }),
  );
}
