import type { NextFunction, Request, Response } from "express";
import { HttpError } from "../lib/httpError.js";
import { anonClient, createUserClient } from "../lib/supabase.js";

/**
 * Verifies the `Authorization: Bearer <access token>` header with Supabase
 * Auth and attaches the user plus a user-scoped Supabase client to the request.
 */
export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.header("authorization") ?? "";
  const [scheme, token] = header.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) {
    throw new HttpError(401, "Missing bearer token");
  }

  // TODO: getUser() is a network round-trip per request. If that becomes a
  // bottleneck, switch to anonClient.auth.getClaims(token), which verifies
  // asymmetric JWTs locally against the project's JWKS.
  const { data, error } = await anonClient.auth.getUser(token);
  if (error || !data.user) {
    throw new HttpError(401, "Invalid or expired token");
  }

  req.auth = { user: data.user, db: createUserClient(token) };
  next();
}

export function getAuth(req: Request) {
  if (!req.auth) throw new Error("getAuth() called on a route without requireAuth");
  return req.auth;
}
