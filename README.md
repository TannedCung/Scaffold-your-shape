# Scaffold Your Shape - Fitness Tracking Application

![Dashboard](documents/images/dashboard.png)

A comprehensive fitness tracking application that allows users to track various exercises (push-ups, pull-ups, bench press, etc.) and outdoor activities (running, walking, swimming, etc.).

## Features

- **Dashboard**: Personalized dashboard showing your fitness statistics and progress
- **Club**: Join fitness communities to connect with like-minded people
- **Challenges**: Compete in fitness challenges with other users
- **Profile**: Track your fitness journey with detailed statistics
- **Sync with Strava**: Seamlessly integrate your Strava activities
- **Multi-agent Chatbot**: Interact with a smart chatbot for assistance

## Tech Stack

- **Next.js 16 + React 19**: App Router, Turbopack, TypeScript (strict)
- **Material UI v9**: UI components and theme; **TanStack Query** for client data
- **NextAuth (Auth.js v4)**: Google sign-in with JWT sessions
- **Neon Postgres**: Serverless PostgreSQL (`@neondatabase/serverless`), plain SQL in `src/lib/db.ts`
- **Cloudflare R2**: Image storage
- **zod**: Validation of every API input

## Getting Started

### Prerequisites

- Node.js 24 (`nvm use` reads `.nvmrc`)
- npm
- A [Neon](https://neon.com) Postgres database (the app connects with the Neon serverless driver) and `psql` for migrations

### Installation

1. Clone and install (this also installs the git pre-commit hook):

```bash
git clone https://github.com/TannedCung/Scaffold-your-shape.git
cd Scaffold-your-shape
npm install
```

2. Configure environment variables — copy the template and fill in the values (`.env.example` lists every variable: NextAuth + Google, `DATABASE_URL`, Strava, Cloudflare R2, `PILI_API_ENDPOINT`):

```bash
cp .env.example .env.local
```

3. Apply the database schema (all migrations, in order):

```bash
for f in db/migrations/*.sql; do psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$f"; done
```

4. Start the development server and open [http://localhost:3000](http://localhost:3000):

```bash
npm run dev
```

### Scripts

| Command                       | Description                                |
| ----------------------------- | ------------------------------------------ |
| `npm run dev`                 | Start the dev server (Turbopack)           |
| `npm run build` / `npm start` | Production build / serve                   |
| `npm run check`               | Lint + typecheck (run before opening a PR) |
| `npm run lint:fix`            | Auto-fix lint issues                       |
| `npm run format`              | Format with Prettier                       |

See [CLAUDE.md](CLAUDE.md) for project conventions and [CONTRIBUTING](documents/CONTRIBUTING.md) for the PR workflow.

## Folder Structure

```
scaffold-your-shape/
├── public/                 # Static files
├── src/
│   ├── app/                # Next.js App Router: thin pages and API routes
│   │   ├── (auth)/         # Sign-in
│   │   ├── (main)/         # Main application pages
│   │   ├── api/            # Route handlers (route() → feature server ops)
│   │   └── layout.tsx      # Root layout
│   ├── features/<domain>/  # model.ts, server/{repo,policy,ops}.ts, client.ts, hooks.ts, components/
│   ├── lib/                # Infrastructure: db, http, auth, env, fetcher, units, query client
│   ├── ui/                 # Domain-free UI: shell, theme, DataState, Snackbar, format
│   ├── config/site.ts      # App facts, navigation, protected routes
│   └── proxy.ts            # Redirects signed-out users away from protected pages
├── db/migrations/          # PostgreSQL schema migrations
├── documents/              # Project documentation
├── .env.example            # Environment variable template
└── ...
```

## License

This project is licensed under the AGPL-3.0 License.
