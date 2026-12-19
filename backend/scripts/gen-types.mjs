// Regenerates the Supabase database types from the local database and writes
// them to both packages, so neither imports source files from the other.
// Usage (from backend/, with local Supabase running): npm run gen:types
import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const types = execSync("npx supabase gen types typescript --local", { encoding: "utf8" });

for (const target of ["src/types/database.ts", "../frontend/src/types/database.ts"]) {
  writeFileSync(target, types);
  console.log(`wrote ${target}`);
}
