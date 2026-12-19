import { Router } from "express";
import { getAuth } from "../middleware/requireAuth.js";
import * as games from "../services/games.service.js";
import { uuidParam } from "./params.js";

export const gamesRouter = Router();

gamesRouter.get("/", async (req, res) => {
  const { db, user } = getAuth(req);
  res.json(await games.listGames(db, user.id));
});

gamesRouter.get("/:gameId", async (req, res) => {
  const { db } = getAuth(req);
  res.json(await games.getGame(db, uuidParam(req.params.gameId)));
});

/** Body: { bowledAt, leagueId?, games: number[][][] } -- one entry per game, 10 frames each. */
gamesRouter.post("/series", async (req, res) => {
  const { db } = getAuth(req);
  res.status(201).json(await games.createSeriesWithGames(db, games.createSeriesSchema.parse(req.body)));
});
