import cors from "cors";
import express from "express";
import { config } from "./config.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { requireAuth } from "./middleware/requireAuth.js";
import { authRouter } from "./routes/auth.routes.js";
import { friendsRouter } from "./routes/friends.routes.js";
import { gamesRouter } from "./routes/games.routes.js";
import { profilesRouter } from "./routes/profiles.routes.js";
import { statsRouter } from "./routes/stats.routes.js";

export function createApp() {
  const app = express();

  app.use(cors({ origin: config.CORS_ORIGINS }));
  app.use(express.json({ limit: "100kb" }));

  app.get("/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.use("/auth", authRouter);
  app.use("/profiles", requireAuth, profilesRouter);
  app.use("/friends", requireAuth, friendsRouter);
  app.use("/games", requireAuth, gamesRouter);
  app.use("/stats", requireAuth, statsRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: "Not found" });
  });
  app.use(errorHandler);

  return app;
}
