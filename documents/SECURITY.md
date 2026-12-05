# Security Guidelines: Scaffold Your Shape

## Authentication
- User sign-in is handled by NextAuth v4 with Google OAuth and JWT session cookies (no email/password accounts).
- `src/proxy.ts` redirects signed-out users away from protected pages; API routes check the session themselves.
- The Pili assistant and the MCP endpoint act as a user only through a short-lived (15 min) assistant token minted per request (`mintAssistantToken` in `src/lib/auth.ts`) and sent as `Authorization: Bearer`.
- Secrets live only in environment variables (see `.env.example`), read on the server through `src/lib/env.ts`, and are never committed. Nothing secret uses the `NEXT_PUBLIC_` prefix.

## Database Security
- The database is reached only from server code (`src/lib/db.ts`, `server-only`) with a server-side `DATABASE_URL`; the browser never talks to Postgres.
- Row Level Security is not used. Authorization is enforced in each domain's `server/policy.ts` (e.g. only the creator edits a challenge; only club creators/admins manage members; private clubs and draft challenges are hidden from non-members).
- All queries are parameterized through the `sql` tag; request fields are allow-listed by zod, never spread into SQL.
- Invariants are enforced in SQL (unique memberships, participations, reactions and Strava links), not with read-then-write checks.

## API Security
- Every route uses `route()` from `src/lib/http.ts`: `auth: 'user'` returns 401 without a session; the few public routes (exercise library, MCP health check, NextAuth) say why in a comment.
- The acting user always comes from the session or assistant token, never from the request body or query.
- Params, query and body are validated with zod; pagination limits are capped; uploads are size-limited and type-checked from the file bytes.
- Errors return a generic message; details are logged server-side only.
- Strava OAuth uses a signed, user-bound `state`; rate limiting is applied by nginx.

## Deployment
- Use HTTPS for all production deployments.
- Keep dependencies up-to-date (Dependabot).
- Regularly audit for vulnerabilities.

## Reporting a vulnerability
- Don't open a public issue; contact the maintainer privately.
