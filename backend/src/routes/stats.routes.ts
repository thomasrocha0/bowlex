import { Router } from "express";
import { getAuth } from "../middleware/requireAuth.js";
import * as stats from "../services/stats.service.js";
import { uuidParam } from "./params.js";

export const statsRouter = Router();

statsRouter.get("/me", async (req, res) => {
  const { db, user } = getAuth(req);
  res.json({ stats: await stats.getStats(db, user.id) });
});

/** `{ stats: null }` when the caller isn't allowed to see this profile's stats. */
statsRouter.get("/:profileId", async (req, res) => {
  const { db } = getAuth(req);
  res.json({ stats: await stats.getStats(db, uuidParam(req.params.profileId)) });
});
