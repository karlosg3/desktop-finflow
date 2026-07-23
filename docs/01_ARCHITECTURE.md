# Architecture & System Setup

> Rewritten to match the as-built app. For a full feature-by-feature status (what's real vs.
> aspirational), see `00_CURRENT_STATE.md`. The previous version of this document described an
> earlier plan (root-level `main.ts`, `deno.land/x/postgres`, a `src/services/`+`src/repositories/`
> layout) that was abandoned during migration and never matched the shipped code.

## 1. Runtime shape

FinFlow is a Vite/React SPA that runs in two contexts:

- **Browser**: `pnpm dev` — a normal Vite dev server, no desktop bindings.
- **Deno Desktop**: `deno task desktop:dev` / `desktop:build` — builds the Vite bundle, then
  `desktop/main.ts` opens a `Deno.BrowserWindow` (webview backend) and serves the built `dist/`
  directory over an internal `Deno.serve` handler, with a path-traversal guard and SPA fallback to
  `index.html`.

```json
// deno.json (actual)
{
  "tasks": {
    "desktop:dev": "pnpm build && deno desktop --allow-read --include=dist --hmr desktop/main.ts",
    "desktop:build": "pnpm build && deno desktop --allow-read --include=dist desktop/main.ts"
  }
}
```

The renderer/desktop trust boundary is `src/contracts/desktop-api.ts` (must stay free of React,
Drizzle, and Deno imports) plus `src/contracts/desktop-bindings.d.ts` and
`src/platform/desktop.ts`. Today it exposes exactly one host function, `getDesktopStatus()`,
bound in `desktop/main.ts` via `window.bind(...)`. All real data access bypasses this boundary
entirely — the renderer calls Neon directly (see below), because Neon's HTTP driver is reachable
from a browser/webview context without a privileged backend process.

## 2. Directory structure (actual)

```
desktop-finance/
├── desktop/
│   └── main.ts                       # Deno Desktop entrypoint: window + static file server
├── docs/                             # Specs, roadmap, and this current-state doc
├── db/
│   └── schema.sql                    # Legacy reference SQL — do not execute (see 05_MIGRATION_WORKFLOW.md)
├── drizzle/                          # Generated migration history (source-controlled)
├── src/
│   ├── api/                          # account/box/card/installment/transaction/settings/
│   │                                 # migration/seed — online-first + in-memory-fallback CRUD
│   ├── components/                   # WiiHeader, WiiDock, WiiChannelCard, NetWorthCard,
│   │                                 # InstallmentChart, ErrorBoundary
│   ├── contracts/                    # desktop-api.ts, desktop-bindings.d.ts (trust boundary)
│   ├── db/
│   │   ├── schema.ts                 # Drizzle schema — source of truth for the DB
│   │   ├── index.ts                  # Neon HTTP client + Drizzle instance (browser/Vite side)
│   │   ├── migrate.ts                # Standalone tsx script: applies drizzle/ migrations
│   │   └── seed.ts                   # Standalone tsx script: calls seedDatabaseViaApi()
│   ├── interfaces/                   # Plain TS types/DTOs per entity
│   ├── pages/                        # DashboardPage, AccountsPage, BoxesPage, CardsPage,
│   │                                 # InstallmentsPage (no TransactionsPage — see 00_CURRENT_STATE.md)
│   ├── platform/
│   │   └── desktop.ts                # Only file allowed to touch globalThis.bindings
│   ├── App.tsx                       # Top-level state + string-based page routing (no router lib)
│   ├── main.tsx                      # ReactDOM root, wraps App in ErrorBoundary
│   └── index.css                     # Tailwind + per-theme CSS (see 00_CURRENT_STATE.md for
│                                      # how completely each theme is actually styled)
├── deno.json                         # Deno Desktop tasks & packaging config
├── drizzle.config.ts                 # drizzle-kit config (schema → drizzle/)
├── vite.config.ts                    # Vite config; @/* alias to src/*
└── package.json                      # pnpm scripts (dev/build/lint/db:*)
```

## 3. Database layer

- **Provider**: Neon serverless PostgreSQL, accessed via `@neondatabase/serverless` (HTTP driver)
  + `drizzle-orm/neon-http` from the renderer (`src/db/index.ts`), and via `postgres` +
  `drizzle-orm/postgres-js` from the standalone migration script (`src/db/migrate.ts`) — two
  different Postgres clients for two different execution contexts, both pointed at the same
  `DATABASE_URL`.
- **Schema source of truth**: `src/db/schema.ts` (Drizzle). `db/schema.sql` is legacy and
  intentionally not executed — see `05_MIGRATION_WORKFLOW.md` for the full migration workflow and
  rules (never hand-edit an applied migration, don't `db:push:prototype` against a shared DB,
  don't run `db:migrate` from the installed desktop app).
- **Fallback**: when `DATABASE_URL` is absent (or a query throws), every `src/api/*.api.ts` module
  falls back to an in-memory array — non-persistent, exists purely so the UI still renders without
  a configured database.
