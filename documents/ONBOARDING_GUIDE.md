# Onboarding Guide: Scaffold Your Shape

## Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/TannedCung/Scaffold-your-shape.git
   cd Scaffold-your-shape
   ```
2. **Install dependencies** (Node 24 via `nvm use`; npm only)
   ```bash
   npm install
   ```
3. **Set up environment variables**
   - Copy `.env.example` to `.env.local` and fill it in. It is the complete list; the server reads it through `src/lib/env.ts`:
     ```env
     NEXTAUTH_URL=http://localhost:3000
     NEXTAUTH_SECRET=            # openssl rand -base64 32
     GOOGLE_CLIENT_ID=
     GOOGLE_CLIENT_SECRET=
     DATABASE_URL=               # Neon Postgres connection string
     STRAVA_CLIENT_ID=
     STRAVA_CLIENT_SECRET=
     STRAVA_REDIRECT_URI=http://localhost:3000/api/auth/strava/callback
     CLOUDFLARE_R2_ACCOUNT_ID=
     CLOUDFLARE_R2_BUCKET=shape-scaffold
     CLOUDFLARE_R2_PUBLIC_URL=   # optional; signed URLs are used when empty
     CLOUDFLARE_R2_ACCESS_KEY_ID=
     CLOUDFLARE_R2_SECRET_ACCESS_KEY=
     PILI_API_ENDPOINT=http://localhost:8991/api/chat
     NEXT_PUBLIC_BASE_URL=http://localhost:3000
     ```
4. **Apply the database migrations**
   ```bash
   for f in db/migrations/*.sql; do psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$f"; done
   ```
5. **Run the development server**
   ```bash
   npm run dev
   ```
   The app will be available at [http://localhost:3000](http://localhost:3000)

6. **Docker (optional)** — the web app behind nginx, plus the Pili assistant (reads `.env.prod`)
   ```bash
   docker compose up -d --build
   ```

## Where things live

- `src/features/<domain>/` — one folder per domain: `model.ts` (zod schemas + types), `server/` (SQL, permissions, use cases), `client.ts` + `hooks.ts` (browser data access), `components/`.
- `src/app/` — thin pages and API routes. `src/lib/` — infrastructure. `src/ui/` — shared UI and theme.
- Read [`CLAUDE.md`](../CLAUDE.md) for the rules and [`DB_SCHEMA.md`](./DB_SCHEMA.md) / [`API_CONTRACTS.md`](./API_CONTRACTS.md) for the data and API.

## Useful Links
- [Neon Documentation](https://neon.com/docs)
- [MUI Documentation](https://mui.com/)
- [TanStack Query Documentation](https://tanstack.com/query/latest)
- [NextAuth.js Documentation](https://next-auth.js.org/)
