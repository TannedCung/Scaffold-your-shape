# Scaffold Your Shape — project rules

Fitness tracking app: activities, clubs, challenges, leaderboards, Strava sync, AI assistant (Pili) and an MCP endpoint.
These rules apply to humans and AI agents working in this repo.

## Stack

- Next.js 16 (App Router, Turbopack) + React 19 + TypeScript (`strict`)
- MUI v9 + Emotion for UI; TanStack Query for client data
- NextAuth v4 (Google, JWT sessions) for auth
- Neon Serverless Postgres via `@neondatabase/serverless` (`src/lib/db.ts`, plain SQL with the `sql` tag)
- Cloudflare R2 for image uploads (`src/features/uploads`)
- zod for every API input
- Node 24 LTS (`.nvmrc`), npm (commit `package-lock.json`; don't mix package managers)

## Commands

```bash
npm run dev          # dev server (Turbopack is the default in Next 16)
npm run check        # lint + typecheck — run before every commit/PR
npm run lint:fix     # auto-fix lint issues
npm run format       # prettier (pre-commit hook formats staged files automatically)
npm run build        # production build (CI runs this)
```

## Architecture & data flow

Code is organised by domain: everything that changes together lives in one folder.

```
src/app/**/page.tsx          thin: renders a feature component
src/app/api/**/route.ts      thin: route() → feature server op
src/features/<domain>/
  model.ts                   zod input schemas + DTO types (the API contract, client-safe)
  server/repo.ts             SQL + row→DTO mapping ('server-only'; the only place that knows columns)
  server/policy.ts           who may see / do what (throws forbidden()/notFound())
  server/ops.ts              use cases called by routes and the MCP tools
  client.ts                  typed fetch per endpoint (apiFetch)
  hooks.ts                   TanStack Query hooks; own their query keys and invalidation
  components/                the domain's UI
src/lib/                     infrastructure: db, http (route wrapper), auth, env, fetcher, units, query client
src/ui/                      domain-free UI: shell, theme + tokens, DataState, format, motion, Snackbar
src/config/site.ts           app facts, navigation, public pages
```

Domains: `activities` (incl. social + `vocabulary.ts`, the single activity-type table), `points` (scoring, rates, leaderboards), `clubs`, `challenges`, `profile`, `strava`, `stats`, `exercises`, `uploads`, `assistant`, `mcp`, `landing`, `shell`, and `pages` (composes several domains into the dashboard and profile pages; nothing imports it).

- Dependency direction: `app` → `features` → `lib`/`ui`. `lib` and `ui` never import features. Features may import another feature's `model`, `client`, `hooks`, `components` and (server code only) `server/*`; no cycles.
- Derived data is computed, not stored: leaderboards and challenge progress are calculated from activities × point rates on read (`features/points`), so writes have no side effects to remember.
- Every list of activity types, units, labels, colours, icons and Strava mappings comes from `features/activities/vocabulary.ts` and `lib/units.ts`.
- The MCP endpoint (`/api/mcp`) and the in-app assistant act as a user via a short-lived token minted by `/api/assistant/pili` (`lib/auth.ts`); Pili forwards it as `Authorization: Bearer`.

## Rules

### Security (non-negotiable)

- **Every API route uses `route()` from `@/lib/http`** with `auth: 'user'` (401 without a session) — or `auth: 'public'` with a one-line comment saying why.
- **Every page needs a session** (`src/proxy.ts`) unless it is listed in `PUBLIC_PAGES` in `config/site.ts`.
- **Authorize, don't just authenticate.** Permission rules live in the domain's `server/policy.ts`; routes and MCP tools call them. The acting user comes from `user.id` (session or assistant token), never from the request body/query.
- Validate params, query and body with the zod schemas in the domain's `model.ts` (allow-list fields; never spread a body into SQL). Bound uploads (size, type) and pagination (`limit` caps).
- Secrets live only in env vars, read through `src/lib/env.ts` (the only `process.env` reader for server config). Anything prefixed `NEXT_PUBLIC_` ships to the browser — never put a secret there. Add every new variable to `env.ts` and `.env.example`.
- Throw `notFound()`/`forbidden()`/`badRequest()`/`conflict()` from `@/lib/http`; anything else becomes a logged, generic 500. Never return raw errors to clients.

### Database

- Schema changes go in a **new** timestamped file in `db/migrations/` (`YYYYMMDDHHMMSS_description.sql`). Never edit a migration that has already been applied.
- Keep `documents/DB_SCHEMA.md` and the affected `features/*/server/repo.ts` in sync with schema changes.
- Multi-row writes go in `transaction()`; enforce invariants (uniqueness, capacity) in SQL, not with read-then-write checks.

### TypeScript & code style

- No `any`, no `@ts-ignore`. Use `unknown` + narrowing, or fix the type.
- Prefix intentionally unused vars/args with `_`.
- Use `console.warn`/`console.error` for real problems; don't leave `console.log` debugging in committed code.
- Server Components by default; add `'use client'` only where state/effects/browser APIs are needed.
- Route params/query/body are parsed by `route()`; pages receive `params` as a `Promise` (`const { id } = await params;`).
- Import via the `@/` alias, not long relative paths.
- Keep files focused: split components past ~300 lines by responsibility.
- Comments explain what the code can't (external quirks, product rules, non-obvious why) — not what it does.
- Formatting is Prettier's job (`.prettierrc.json`); don't hand-format or bikeshed it in review.

### UI

- Use MUI components and the theme (`src/ui/theme/theme.ts`, `src/ui/theme/tokens.ts`) — no hard-coded colors.
- Every data view renders through `<DataState>` (`src/ui/DataState.tsx`) for loading, error and empty states.
- Show user feedback through `useSnackbar()` (`src/ui/Snackbar.tsx`), not `alert()` or local alerts.
- After a mutation, invalidate the affected query keys; never reload the page.

## Git workflow

- Branch from `main`: `feat/…`, `fix/…`, `chore/…`, `docs/…`. Don't commit directly to `main`.
- [Conventional Commits](https://www.conventionalcommits.org): `feat: add club invites`, `fix(strava): handle token refresh`. Describe the change — avoid messages like `fix: linting`.
- One logical change per PR; fill in the PR template. CI (lint, typecheck, build) must be green.
- Never commit `.env*` files (only `.env.example`), build output, or editor/backup files.
