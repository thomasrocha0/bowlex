import { z } from "zod";
import { HttpError } from "../lib/httpError.js";
import { anonClient } from "../lib/supabase.js";

// Mirrors src/lib/auth.ts in the app. Once the app's auth hooks call this
// server, the app no longer needs usernameToAuthEmail and the copy there can go.
export const credentialsSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,20}$/, "3-20 characters: lowercase letters, numbers, and underscores only."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});
export type Credentials = z.infer<typeof credentialsSchema>;

function usernameToAuthEmail(username: string): string {
  return `${username}@users.bowling-tracker.invalid`;
}

/** The token bundle the app stores and sends back as `Authorization: Bearer <access_token>`. */
function toSessionResponse(session: { access_token: string; refresh_token: string; expires_at?: number } | null) {
  if (!session) throw new HttpError(401, "No session returned");
  return {
    accessToken: session.access_token,
    refreshToken: session.refresh_token,
    expiresAt: session.expires_at ?? null,
  };
}

export async function signUp({ username, password }: Credentials) {
  const { data, error } = await anonClient.auth.signUp({
    email: usernameToAuthEmail(username),
    password,
    options: { data: { username } },
  });
  if (error) {
    if (/already registered|profiles_username_key/i.test(error.message)) {
      throw new HttpError(409, "That username is already taken.");
    }
    throw new HttpError(400, error.message);
  }
  return toSessionResponse(data.session);
}

export async function signIn({ username, password }: Credentials) {
  const { data, error } = await anonClient.auth.signInWithPassword({
    email: usernameToAuthEmail(username),
    password,
  });
  if (error) throw new HttpError(401, "Incorrect username or password.");
  return toSessionResponse(data.session);
}

export async function refresh(refreshToken: string) {
  const { data, error } = await anonClient.auth.refreshSession({ refresh_token: refreshToken });
  if (error) throw new HttpError(401, "Session expired, sign in again.");
  return toSessionResponse(data.session);
}
