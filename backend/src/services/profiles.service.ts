import { z } from "zod";
import { unwrap } from "../lib/db.js";
import type { Db } from "../lib/supabase.js";

const SEARCH_LIMIT = 20;

export const updateProfileSchema = z
  .object({
    display_name: z.string().trim().min(1).max(50),
    avatar_url: z.url().nullable(),
    stats_visibility: z.enum(["public", "friends_only", "private"]),
  })
  .partial()
  .strict();
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

/** Usernames are [a-z0-9_]; anything else can't match, and this keeps ilike wildcards out of user input. */
export const searchQuerySchema = z.string().trim().toLowerCase().regex(/^[a-z0-9_]{1,20}$/);

export async function getProfile(db: Db, profileId: string) {
  return unwrap(await db.from("profiles").select("*").eq("id", profileId).single());
}

export async function updateProfile(db: Db, profileId: string, changes: UpdateProfileInput) {
  return unwrap(await db.from("profiles").update(changes).eq("id", profileId).select().single());
}

/** Username search, excluding the caller. `_` is an ilike wildcard, so it's escaped. */
export async function searchProfiles(db: Db, query: string, excludeProfileId: string) {
  const pattern = `%${query.replace(/_/g, "\\_")}%`;
  return unwrap(
    await db
      .from("profiles")
      .select("*")
      .ilike("username", pattern)
      .neq("id", excludeProfileId)
      .order("username")
      .limit(SEARCH_LIMIT),
  );
}
