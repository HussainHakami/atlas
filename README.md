# Atlas — Wealth Intelligence Platform

> ثروتك. في ثوانٍ.

Personal Wealth OS for Saudi individuals — know your net worth, health score, and next step in under 30 seconds.

## Quick Start

```bash
pnpm install
pnpm db:push
pnpm build
pnpm test

# API server
pnpm --filter @atlas/server dev

# Web app (mobile-first)
pnpm --filter @atlas/web dev
```

- API: http://localhost:3001/trpc
- Web: http://localhost:3000

## Architecture

```
apps/
  server/     Express + tRPC API
  web/        Mobile-first React UI
packages/
  engines/wealth/        Wealth Engine v1.0 (7 sub-engines)
  engines/intelligence/  Insight Engine + Wealth Coach
  dashboard/             Home dashboard builder
  store/                 Data layer + auth
  database/              Prisma + SQLite/PostgreSQL
  api/                   tRPC routers
  trust/                 Audit log + legal disclaimers
```

## MVP Features

- **Today** — Morning brief + 5 cards (Net Worth, Health, Allocation, Goals, AI Summary)
- **Wealth Engine** — Net worth, allocation, growth, goals, health score
- **Wealth Coach** — Ready questions with data-driven answers
- **Wealth Timeline** — Automatic milestones
- **Trust Layer** — Audit log, explainable numbers, data export
- **Auth** — Register/login with session tokens
- **ar/en** — Arabic-first UI

## Docs

- [PRD](docs/PRD.md)
- [Trust Principles](docs/TRUST.md)
- [Voice Guide](docs/VOICE.md)
- [Engines](docs/ENGINES.md)

## Freemium

| Feature | Free | Premium (9.99 SAR) |
|---------|------|-------------------|
| Dashboard | ✅ | ✅ |
| Assets | 8 max | Unlimited |
| AI suggestions | 1/week | Daily |
| Timeline | 12 months | Lifetime |

## License

Private — HussainHakami/atlas
