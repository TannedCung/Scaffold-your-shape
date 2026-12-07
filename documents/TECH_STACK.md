# Tech Stack: Scaffold Your Shape

- **Frontend:** React 19, Next.js 16 App Router (Turbopack), TypeScript (strict)
- **UI:** Material UI v9 + Emotion; MUI X Charts, Leaflet maps, react-three-fiber
- **Client data:** TanStack Query (hooks per domain in `src/features/*/hooks.ts`)
- **Authentication:** NextAuth v4 (Google, JWT sessions); short-lived assistant tokens for Pili/MCP
- **Database:** Neon Serverless Postgres via `@neondatabase/serverless`, plain parameterized SQL (`src/lib/db.ts`); migrations in `db/migrations/`
- **Validation:** zod schemas in each domain's `model.ts`
- **Storage:** Cloudflare R2 (S3 API) for images
- **Integrations:** Strava OAuth + activity import; Pili AI assistant over MCP (`/api/mcp`)
- **Deployment:** Docker, Docker Compose, nginx (reverse proxy + rate limiting)
- **CI/CD:** GitHub Actions (lint, typecheck, build), Dependabot
