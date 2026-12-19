# Bowling Stat Tracker

See [CLAUDE.md](./CLAUDE.md) for the intended architecture, data model, and conventions.

The repo has two independent packages, each with its own `package.json`, `node_modules` and `.env`:

- [`frontend/`](./frontend) — the Expo / React Native app
- [`backend/`](./backend) — the API server (Express + TypeScript) and the Supabase project (migrations, local config)

## Prerequisites

- Node.js (LTS, 20.6+ for `--env-file`)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/), running — the local Supabase stack runs in Docker
- The [Expo Go](https://expo.dev/go) app on your phone, or an Android/iOS simulator, for running on-device

## Setup

Install dependencies and create env files in both packages:

```
cd backend
npm install
cp .env.example .env

cd ../frontend
npm install
cp .env.example .env
```

- `backend/.env` — `SUPABASE_URL` and `SUPABASE_ANON_KEY`. For local development, `npm run dev` prints both (as "API URL" and the publishable/anon key) the first time it starts Supabase.
- `frontend/.env` — `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_ANON_KEY`, same values. The app won't start without these — `frontend/src/lib/supabase.ts` throws on missing config.

## Running

Use two terminals:

```
cd backend
npm run dev      # starts local Supabase (Docker), then the API on http://localhost:3000 with auto-reload
```

```
cd frontend
npm run dev      # starts Expo
```

From the Expo dev tools, scan the QR code with Expo Go, or press `a` / `i` / `w` for Android, iOS or web. Note that `127.0.0.1` in an env file means "this device": on a physical phone or the Android emulator, use your PC's LAN IP (or `10.0.2.2` on the Android emulator) instead.

Other backend scripts:

```
npm run db:stop     # stop the local Supabase containers
npm run db:reset    # recreate the local database from migrations + seed.sql
npm run gen:types   # regenerate database types into backend/ and frontend/ (needs local Supabase running)
npm run typecheck
```

## Testing

Scoring and frame-validation logic (`frontend/src/lib/scoring.ts`) is unit tested — this is the highest-risk logic in the app, so keep it covered as it changes.

```
cd frontend
npm test
npm run typecheck
```

## Project structure

```
frontend/
  src/
    screens/       # auth, games, stats, social, profile — one folder per feature area
    navigation/    # React Navigation stack + route param types
    hooks/         # React Query hooks (useGames, useFriends, ...)
    store/         # Zustand stores for local-only UI state
    lib/           # scoring/stat calculation functions, Supabase client
    types/         # generated database types and shared domain types
backend/
  src/
    routes/        # HTTP layer: one router per service (profiles, friends, games, stats, auth)
    services/      # business logic + Supabase queries, run as the calling user
    middleware/    # auth (bearer token -> user-scoped Supabase client), error handling
    lib/           # Supabase clients, error helpers
    types/         # generated database types
  scripts/         # gen-types.mjs
  supabase/
    migrations/    # SQL migrations (schema, RLS policies, views, functions)
    functions/     # Edge Functions, if/when needed
```
