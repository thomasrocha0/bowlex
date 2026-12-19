import type { PostgrestError } from "@supabase/supabase-js";
import { HttpError } from "./httpError.js";

/**
 * Unwraps a Supabase `{ data, error }` result, translating Postgres/PostgREST
 * error codes into HTTP errors so services can just `return unwrap(await ...)`.
 */
export function unwrap<T>({ data, error }: { data: T; error: PostgrestError | null }): T {
  if (error) throw toHttpError(error);
  return data;
}

export function toHttpError(error: PostgrestError): HttpError {
  switch (error.code) {
    case "PGRST116": // .single() matched zero rows -- including rows RLS hides
      return new HttpError(404, "Not found");
    case "23505": // unique_violation
      return new HttpError(409, "Already exists");
    case "23503": // foreign_key_violation
      return new HttpError(400, "Referenced record does not exist");
    case "23514": // check_violation
    case "P0001": // plain `raise exception` in our RPCs -- messages are written to be user-safe
      return new HttpError(400, error.message);
    case "42501": // insufficient_privilege / RLS rejection
      return new HttpError(403, "Forbidden");
    default:
      return new HttpError(500, "Database error");
  }
}
