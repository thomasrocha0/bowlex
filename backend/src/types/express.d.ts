import type { User } from "@supabase/supabase-js";
import type { Db } from "../lib/supabase.js";

declare global {
  namespace Express {
    interface Request {
      /** Set by requireAuth. Read it through getAuth(req), which narrows away undefined. */
      auth?: { user: User; db: Db };
    }
  }
}

export {};
