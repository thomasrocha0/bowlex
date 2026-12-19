import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../types/database.js";
import { config } from "../config.js";

export type Db = SupabaseClient<Database>;

const serverOptions = {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
} as const;

/**
 * Unauthenticated client: used only for auth endpoints (sign in, sign up,
 * refresh) and for verifying access tokens. Never used for data queries.
 */
export const anonClient: Db = createClient<Database>(config.SUPABASE_URL, config.SUPABASE_ANON_KEY, serverOptions);

/**
 * A client that acts *as the calling user*, by forwarding their access token.
 * This is deliberate: RLS policies, auth.uid() inside RPCs (accept_friend_request,
 * block_user, get_friend_stats, ...) and the block-invisibility rules all keep
 * working unchanged. Do not swap this for a service-role client -- that would
 * bypass RLS and force every ownership/visibility check to be re-implemented
 * (and kept in sync) in this server.
 */
export function createUserClient(accessToken: string): Db {
  return createClient<Database>(config.SUPABASE_URL, config.SUPABASE_ANON_KEY, {
    ...serverOptions,
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}
