import { unwrap } from "../lib/db.js";
import type { Db } from "../lib/supabase.js";

export interface GameStats {
  average: number;
  highGame: number;
  highSeries: number;
  strikePercentage: number;
  sparePercentage: number;
  openFramePercentage: number;
}

/**
 * Aggregated stats for any profile, the caller's own included. get_friend_stats
 * is the one place the owner / accepted-friend / stats_visibility check runs.
 * It returns zero rows when the caller may not see the stats, so this returns null.
 */
export async function getStats(db: Db, profileId: string): Promise<GameStats | null> {
  const rows = unwrap(await db.rpc("get_friend_stats", { target_profile_id: profileId }));
  const row = rows?.[0];
  if (!row) return null;

  return {
    average: row.average,
    highGame: row.high_game,
    highSeries: row.high_series,
    strikePercentage: row.strike_percentage,
    sparePercentage: row.spare_percentage,
    openFramePercentage: row.open_frame_percentage,
  };
}
