import { unwrap } from "../lib/db.js";
import type { Db } from "../lib/supabase.js";

// Friend requests, friendships and blocks. Every query runs as the caller,
// so the friendships/blocks RLS policies (including block invisibility)
// decide what each user can see -- see "Blocking" in CLAUDE.md.

export async function listFriends(db: Db, profileId: string) {
  return unwrap(
    await db
      .from("friendships")
      .select("*, requester:requester_id(*), addressee:addressee_id(*)")
      .eq("status", "accepted")
      .or(`requester_id.eq.${profileId},addressee_id.eq.${profileId}`),
  );
}

export async function listIncomingRequests(db: Db, profileId: string) {
  return unwrap(
    await db
      .from("friendships")
      .select("*, requester:requester_id(*)")
      .eq("status", "pending")
      .eq("addressee_id", profileId),
  );
}

export async function listOutgoingRequests(db: Db, profileId: string) {
  return unwrap(
    await db
      .from("friendships")
      .select("*, addressee:addressee_id(*)")
      .eq("status", "pending")
      .eq("requester_id", profileId),
  );
}

/**
 * Returns nothing on purpose. Reading the row back (.select()) can fail when
 * the addressee has blocked the requester, which would reveal the block. The
 * route must answer the same way whether or not a block exists.
 */
export async function sendRequest(db: Db, requesterId: string, addresseeId: string): Promise<void> {
  unwrap(await db.from("friendships").insert({ requester_id: requesterId, addressee_id: addresseeId, status: "pending" }));
}

/** Atomic via the accept_friend_request RPC (also deletes the reverse pending row). */
export async function acceptRequest(db: Db, friendshipId: string) {
  return unwrap(await db.rpc("accept_friend_request", { p_friendship_id: friendshipId }));
}

/** One delete covers unfriending, cancelling an outgoing request, and declining an incoming one. */
export async function removeFriendship(db: Db, friendshipId: string) {
  return unwrap(await db.from("friendships").delete().eq("id", friendshipId).select().single());
}

export async function listBlocks(db: Db, profileId: string) {
  return unwrap(
    await db.from("blocks").select("*, blocked:profiles!blocks_blocked_id_fkey(*)").eq("blocker_id", profileId),
  );
}

/** Atomic via the block_user RPC (also deletes any friendship row between the two). */
export async function blockUser(db: Db, blockedId: string) {
  return unwrap(await db.rpc("block_user", { p_blocked_id: blockedId }));
}

export async function unblock(db: Db, blockId: string) {
  return unwrap(await db.from("blocks").delete().eq("id", blockId).select().single());
}
