# Scaffold Your Shape — project rules

Fitness tracking app: activities, clubs, challenges, leaderboards, Strava sync, AI assistant (Pili) and an MCP endpoint.
These rules apply to humans and AI agents working in this repo.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript (`strict`)
- MUI v7 + Emotion for UI (Tailwind is installed but MUI is the primary styling system)
- NextAuth v4 (Google) for auth — **not** Supabase Auth
- Supabase Postgres via `@supabase/supabase-js` (`src/lib/supabase.ts`)
- Upstash Redis for leaderboard caching, Cloudflare R2 for image uploads
- Node 22 (`.nvmrc`), npm (commit `package-lock.json`; don't mix package managers)

## Commands

```bash
npm run dev          # dev server (Turbopack)
npm run check        # lint + typecheck — run before every commit/PR
npm run lint:fix     # auto-fix lint issues
npm run format       # prettier (pre-commit hook formats staged files automatically)
npm run build        # production build (CI runs this)
```

## Architecture & data flow

```
page / component (client)  →  hooks/useX.ts  →  services/xService.ts  →  fetchApi (lib/api.ts)
                                                                              ↓
                                         app/api/**/route.ts  →  supabase / redis / external APIs
```

- `src/app/(main)`, `src/app/(auth)` — route groups for pages. `src/app/api` — route handlers.
- `src/components/<feature>/` — UI grouped by feature; `components/common` for shared pieces.
- `src/hooks/` — client data hooks (`useX`), one concern per hook.
- `src/services/` — client-side API wrappers. Server-only code uses the `.server.ts` suffix and must never be imported from a client component.
- `src/lib/` — infrastructure clients and server logic (auth, supabase, redis, leaderboards).
- `src/types/index.ts` — shared domain types. DB row types end in `Db` (e.g. `ClubDb`); UI-facing types don't.
- `src/constants/`, `src/utils/` — pure, side-effect-free helpers.

Put new code in the layer it belongs to; don't call Supabase directly from components.

## Rules

### Security (non-negotiable)

- **Every API route must authenticate** with `getServerSession(authOptions)` and return 401 if there's no `session.user.id` — unless it's intentionally public, in which case say so in a comment at the top of the file.
- **Authorize, don't just authenticate.** The server Supabase client uses the anon key and RLS does not know NextAuth users, so ownership/role checks in the route are the only protection. Always derive the acting user from the session, never from the request body/query (`userId` in a body is a red flag).
- Validate request bodies with `zod` at the route boundary. Bound uploads (size, MIME type) and pagination (`limit` caps).
- Secrets live only in env vars. Anything prefixed `NEXT_PUBLIC_` ships to the browser — never put a secret there. Add every new variable to `.env.example`.
- Don't return raw error objects/stack traces (`details: String(e)`) to clients; log server-side, return a generic message.

### Database

- Schema changes go in a **new** timestamped file in `supabase/migrations/` (`YYYYMMDDHHMMSS_description.sql`, via `supabase migration new`). Never edit a migration that has already been applied.
- Keep `documents/DB_SCHEMA.md` and `src/types/index.ts` in sync with schema changes.

### TypeScript & code style

- No `any`, no `@ts-ignore`. Use `unknown` + narrowing, or fix the type.
- Prefix intentionally unused vars/args with `_`.
- Use `console.warn`/`console.error` for real problems; don't leave `console.log` debugging in committed code.
- Server Components by default; add `'use client'` only where state/effects/browser APIs are needed.
- Route handler `params` are a `Promise` in Next 15: `const { id } = await params;`.
- Import via the `@/` alias, not long relative paths.
- Keep files focused. Components over ~400 lines (e.g. `ChatPopup.tsx`, `profile/page.tsx`) should be split when you touch them, not grown further.
- Formatting is Prettier's job (`.prettierrc.json`); don't hand-format or bikeshed it in review.

### UI

- Use MUI components and the theme (`src/contexts/ThemeRegistry.tsx`, `src/constants/colors.ts`) — no hard-coded colors.
- Every data view handles loading, error, and empty states.
- Show user-facing errors through `SnackbarProvider`, not `alert()`.

## Git workflow

- Branch from `main`: `feat/…`, `fix/…`, `chore/…`, `docs/…`. Don't commit directly to `main`.
- [Conventional Commits](https://www.conventionalcommits.org): `feat: add club invites`, `fix(strava): handle token refresh`. Describe the change — avoid messages like `fix: linting`.
- One logical change per PR; fill in the PR template. CI (lint, typecheck, build) must be green.
- Never commit `.env*` files (only `.env.example`), build output, or editor/backup files.
