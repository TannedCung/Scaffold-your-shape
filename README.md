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

- **ReactJS**: Using Next.js 15+ for frontend framework
- **Material UI**: For modern, responsive UI components
- **Auth.js**: For secure user authentication
- **Neon Postgres**: Serverless PostgreSQL database (`@neondatabase/serverless`)
- **Upstash Redis & Cloudflare R2**: Leaderboard caching and image storage

## Getting Started

### Prerequisites

- Node.js 22+ (`nvm use` reads `.nvmrc`)
- npm
- [Neon CLI (`neonctl`)](https://neon.com/docs/reference/neon-cli) or `psql` for database migrations

### Installation

1. Clone and install (this also installs the git pre-commit hook):

```bash
git clone https://github.com/TannedCung/Scaffold-your-shape.git
cd Scaffold-your-shape
npm install
```

2. Configure environment variables — copy the template and fill in what you need:

```bash
cp .env.example .env.local
```

3. Apply the database schema:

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
│   ├── app/                # Next.js App Router
│   │   ├── (auth)/         # Authentication routes
│   │   ├── (main)/         # Main application routes
│   │   └── layout.tsx      # Root layout
│   ├── components/         # UI components, grouped by feature
│   ├── contexts/           # React contexts / providers
│   ├── hooks/              # Client data hooks
│   ├── lib/                # Infrastructure clients & server logic
│   ├── services/           # API client wrappers
│   ├── types/              # TypeScript types
│   └── utils/              # Helper functions
├── db/migrations/          # PostgreSQL schema migrations (Neon)
├── .env.example            # Environment variable template
└── ...
```

## License

This project is licensed under the AGPL-3.0 License.
