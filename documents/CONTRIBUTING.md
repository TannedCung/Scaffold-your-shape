# Contributing Guide: Scaffold Your Shape

Thank you for considering contributing!

## Setup

```bash
nvm use                      # Node 22, see .nvmrc
npm install                  # also installs the git pre-commit hook (husky)
cp .env.example .env.local   # fill in the values you need
npm run dev
```

## How to Contribute

1. Fork the repo and create a branch from `main` (`feat/…`, `fix/…`, `chore/…`, `docs/…`).
2. Make focused commits using [Conventional Commits](https://www.conventionalcommits.org) (`feat: …`, `fix: …`).
3. Run `npm run check` (lint + typecheck) before pushing. The pre-commit hook formats and lints staged files.
4. Open a PR and fill in the template. CI must pass.
5. Follow the project rules in [`CLAUDE.md`](../CLAUDE.md) — especially the API security and migration rules.
6. Respect the minimal blue-green UI and MUI usage (see PRD).

## Reporting security issues

Don't open public issues for vulnerabilities — see [SECURITY.md](./SECURITY.md).

## Code of Conduct

- Be respectful and constructive.
- No spam, harassment, or discrimination.
