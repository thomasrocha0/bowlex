import { Router } from "express";
import { getAuth } from "../middleware/requireAuth.js";
import * as profiles from "../services/profiles.service.js";
import { uuidParam } from "./params.js";

export const profilesRouter = Router();

profilesRouter.get("/me", async (req, res) => {
  const { db, user } = getAuth(req);
  res.json(await profiles.getProfile(db, user.id));
});

profilesRouter.patch("/me", async (req, res) => {
  const { db, user } = getAuth(req);
  res.json(await profiles.updateProfile(db, user.id, profiles.updateProfileSchema.parse(req.body)));
});

profilesRouter.get("/me/settings", async (req, res) => {
  const { db, user } = getAuth(req);
  res.json(await profiles.getSettings(db, user.id));
});

profilesRouter.patch("/me/settings", async (req, res) => {
  const { db, user } = getAuth(req);
  res.json(await profiles.updateSettings(db, user.id, profiles.updateSettingsSchema.parse(req.body)));
});

// GET /profiles/search?q=ali
profilesRouter.get("/search", async (req, res) => {
  const { db, user } = getAuth(req);
  const q = profiles.searchQuerySchema.parse(req.query.q);
  res.json(await profiles.searchProfiles(db, q, user.id));
});

profilesRouter.get("/:profileId", async (req, res) => {
  const { db } = getAuth(req);
  res.json(await profiles.getProfile(db, uuidParam(req.params.profileId)));
});
