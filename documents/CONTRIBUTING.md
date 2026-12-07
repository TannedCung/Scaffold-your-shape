# Contributing Guide: Scaffold Your Shape

Thank you for considering contributing!

## Setup

```bash
nvm use                      # Node 24, see .nvmrc
npm install                  # also installs the git pre-commit hook (husky)
cp .env.example .env.local   # fill in the values you need
for f in db/migrations/*.sql; do psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$f"; done
npm run dev
```

## How to Contribute

1. Fork the repo and create a branch from `main` (`feat/…`, `fix/…`, `chore/…`, `docs/…`).
2. Make focused commits using [Conventional Commits](https://www.conventionalcommits.org) (`feat: …`, `fix: …`).
3. Run `npm run check` (lint + typecheck) before pushing. The pre-commit hook formats and lints staged files.
4. Open a PR and fill in the template. CI must pass.
5. Follow the project rules in [`CLAUDE.md`](../CLAUDE.md) — especially the API security and migration rules. Code goes in its domain folder (`src/features/<domain>/`); schema changes go in a new file in `db/migrations/` with [`DB_SCHEMA.md`](./DB_SCHEMA.md) updated, and new or changed endpoints in [`API_CONTRACTS.md`](./API_CONTRACTS.md).
6. Respect the minimal blue-green UI and MUI usage (see PRD).

## Reporting security issues

Don't open public issues for vulnerabilities — see [SECURITY.md](./SECURITY.md).

## Code of Conduct

- Be respectful and constructive.
- No spam, harassment, or discrimination.
