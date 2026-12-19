import { Router } from "express";
import { z } from "zod";
import { getAuth } from "../middleware/requireAuth.js";
import * as friends from "../services/friends.service.js";
import { uuidParam } from "./params.js";

export const friendsRouter = Router();

// --- Friendships ---------------------------------------------------------

friendsRouter.get("/", async (req, res) => {
  const { db, user } = getAuth(req);
  res.json(await friends.listFriends(db, user.id));
});

/** Unfriend, cancel an outgoing request, or decline an incoming one. */
friendsRouter.delete("/:friendshipId", async (req, res) => {
  const { db } = getAuth(req);
  res.json(await friends.removeFriendship(db, uuidParam(req.params.friendshipId)));
});

// --- Requests ------------------------------------------------------------

friendsRouter.get("/requests/incoming", async (req, res) => {
  const { db, user } = getAuth(req);
  res.json(await friends.listIncomingRequests(db, user.id));
});

friendsRouter.get("/requests/outgoing", async (req, res) => {
  const { db, user } = getAuth(req);
  res.json(await friends.listOutgoingRequests(db, user.id));
});

/** Always 204 with no body, so a blocked user can't tell they're blocked. */
friendsRouter.post("/requests", async (req, res) => {
  const { db, user } = getAuth(req);
  const { addresseeId } = z.object({ addresseeId: z.uuid() }).parse(req.body);
  await friends.sendRequest(db, user.id, addresseeId);
  res.status(204).end();
});

friendsRouter.post("/requests/:friendshipId/accept", async (req, res) => {
  const { db } = getAuth(req);
  res.json(await friends.acceptRequest(db, uuidParam(req.params.friendshipId)));
});

// --- Blocks --------------------------------------------------------------

friendsRouter.get("/blocks", async (req, res) => {
  const { db, user } = getAuth(req);
  res.json(await friends.listBlocks(db, user.id));
});

friendsRouter.post("/blocks", async (req, res) => {
  const { db } = getAuth(req);
  const { userId } = z.object({ userId: z.uuid() }).parse(req.body);
  res.status(201).json(await friends.blockUser(db, userId));
});

friendsRouter.delete("/blocks/:blockId", async (req, res) => {
  const { db } = getAuth(req);
  res.json(await friends.unblock(db, uuidParam(req.params.blockId)));
});
