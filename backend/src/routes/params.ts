import { z } from "zod";

/** Validates a UUID route param. Malformed ids become a 400 instead of a Postgres cast error. */
export const uuidParam = (value: unknown) => z.uuid().parse(value);
