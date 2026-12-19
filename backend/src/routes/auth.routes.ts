import { Router } from "express";
import { z } from "zod";
import * as auth from "../services/auth.service.js";

export const authRouter = Router();

authRouter.post("/signup", async (req, res) => {
  res.status(201).json(await auth.signUp(auth.credentialsSchema.parse(req.body)));
});

authRouter.post("/signin", async (req, res) => {
  res.json(await auth.signIn(auth.credentialsSchema.parse(req.body)));
});

authRouter.post("/refresh", async (req, res) => {
  const { refreshToken } = z.object({ refreshToken: z.string().min(1) }).parse(req.body);
  res.json(await auth.refresh(refreshToken));
});

// Sign-out stays on the client for now: it throws away its tokens. Revoking the
// refresh token on the server would need the service-role key (auth.admin.signOut).
