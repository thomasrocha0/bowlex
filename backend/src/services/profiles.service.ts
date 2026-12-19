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

export const updateSettingsSchema = z
  .object({
    ask_for_leaves: z.boolean(),
  })
  .partial()
  .strict();
export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;

// Returned until the user saves a setting for the first time (no row exists yet).
const DEFAULT_SETTINGS = { ask_for_leaves: false };

/** Usernames are [a-z0-9_]; anything else can't match, and this keeps ilike wildcards out of user input. */
export const searchQuerySchema = z.string().trim().toLowerCase().regex(/^[a-z0-9_]{1,20}$/);

export async function getProfile(db: Db, profileId: string) {
  return unwrap(await db.from("profiles").select("*").eq("id", profileId).single());
}

export async function updateProfile(db: Db, profileId: string, changes: UpdateProfileInput) {
  return unwrap(await db.from("profiles").update(changes).eq("id", profileId).select().single());
}

export async function getSettings(db: Db, profileId: string) {
  const row = unwrap(
    await db.from("user_settings").select("ask_for_leaves").eq("profile_id", profileId).maybeSingle(),
  );
  return { ...DEFAULT_SETTINGS, ...row };
}

export async function updateSettings(db: Db, profileId: string, changes: UpdateSettingsInput) {
  return unwrap(
    await db
      .from("user_settings")
      .upsert({ profile_id: profileId, ...changes, updated_at: new Date().toISOString() }, { onConflict: "profile_id" })
      .select("ask_for_leaves")
      .single(),
  );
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
