# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

FinFlow: single-user personal finance desktop app. React 18 + Vite frontend, packaged as a native
desktop app via Deno Desktop (`deno desktop`, webview backend), backed by serverless Neon
PostgreSQL through Drizzle ORM. UI is a multi-theme "console" shell (Wii channel grid, Xbox 360
blades, PS3 XMB, GameCube, Mobile FinTech) — theme is user-switchable at runtime without reload.

## Commands

Frontend (pnpm):
- `pnpm dev` — Vite dev server at `http://localhost:3000`
- `pnpm build` — `tsc` typecheck + Vite production build to `dist/`
- `pnpm preview` — serve the production build locally
- `pnpm lint` — ESLint over the whole repo
- `pnpm format` — Prettier over `src/**/*.{ts,tsx,css,json,md}`

Database (Drizzle, requires `DATABASE_URL` in `.env`):
- `pnpm db:generate -- --name <migration_name>` — generate a named migration from `src/db/schema.ts`
- `pnpm db:check` — validate the generated migration
- `pnpm db:migrate` — apply pending migrations (`src/db/migrate.ts`), run from CI/release only
- `pnpm db:seed` — run idempotent seed script (`src/db/seed.ts`)
- `pnpm db:studio` — Drizzle Studio GUI
- `pnpm db:push:prototype` — push schema directly, bypassing migration history (disposable local DBs only, see rules below)

Desktop packaging (Deno, from `deno.json` tasks):
- `deno task desktop:dev` — `pnpm build` then launch the webview desktop shell with HMR
- `deno task desktop:build` — `pnpm build` then launch the webview shell without HMR (does not produce a packaged binary — see below for that)
- `deno task desktop:build:linux` — produces `bin/linux/FinFlow.deb`; cross-compiles via `--target x86_64-unknown-linux-gnu`, runs from any host
- `deno task desktop:build:windows` — produces `bin/windows/FinFlow.msi`; cross-compiles via `--target x86_64-pc-windows-msvc`, runs from any host
- `deno task desktop:build:macos` — produces `bin/macos/FinFlow.dmg`; **must be run on an actual macOS host** (`.dmg` packaging needs `hdiutil`, no cross-compile target is passed)
- `deno task desktop:build:all` — `--all-targets` sanity build for all 3 platforms at once, using `deno.json`'s `desktop.output` defaults (directory/`.app` bundles, not the polished installer formats above)

There is no test suite configured in this repo.

## Architecture

### Renderer / desktop boundary

The React app is a plain Vite SPA. It is rendered two ways:
1. In a browser via `pnpm dev` — no desktop bindings, `getDesktopStatus()` resolves `null`.
2. Inside the Deno Desktop webview (`desktop/main.ts`) — Deno serves the built `dist/` bundle and
   injects a global `bindings` object (typed via `src/contracts/desktop-bindings.d.ts`) that exposes
   privileged host functions registered with `window.bind(...)` in `desktop/main.ts`.

`src/contracts/desktop-api.ts` is the JSON-serializable contract shared by both sides — it must stay
free of React, Drizzle, and Deno imports since it is the trust boundary between the untrusted
renderer and privileged desktop code. `src/platform/desktop.ts` is the only place renderer code
should touch `globalThis.bindings`; application code calls it, never `globalThis` directly.

### Data layer: online-first with in-memory fallback

Every module in `src/api/*.api.ts` (account, box, card, installment, transaction, settings) follows
the same shape: try the Neon DB via Drizzle first (`isOnlineDatabaseAvailable()` + `db` from
`src/db/index.ts`), catch and `console.warn` on failure, fall back to a module-level in-memory array.
This means the app is usable offline/without `DATABASE_URL`, but the in-memory store is not
persisted and resets on reload. When adding a new entity, replicate this fetch/create/update/delete
pattern rather than introducing a different persistence strategy.

`src/db/index.ts` resolves `DATABASE_URL` from either `process.env` (Node/Deno-side) or
`import.meta.env` (Vite-side `VITE_DATABASE_URL`/`DATABASE_URL`) — both must be checked when
touching connection logic.

### Schema and migrations

`src/db/schema.ts` (Drizzle) is the single source of truth for the DB schema — 6 tables:
`user_settings`, `accounts`, `boxes` (NuBank-style "Caixinhas" savings goals), `cards`,
`transactions`, `installments`. `db/schema.sql` is legacy reference only and must never be executed
alongside Drizzle migrations (see `docs/05_MIGRATION_WORKFLOW.md` for the full rationale — it will
be deleted once reconciled).

Migration workflow rules (see `docs/05_MIGRATION_WORKFLOW.md`):
- Change `src/db/schema.ts` → `pnpm db:generate -- --name <x>` → review SQL in `drizzle/` →
  `pnpm db:check` → commit schema + generated `drizzle/` files together.
- Never edit, rename, or delete an already-applied migration file.
- `db:push:prototype` is for disposable local DBs only — never against the shared Neon instance.
- Never run `db:migrate` against the remote Neon DB from the installed desktop app — migrations run
  from CI/an operator-controlled release process only.
- Seed scripts (`src/db/seed.ts`, `src/api/seed.api.ts`) must stay explicit/idempotent; they are not
  startup work and must not run automatically on app boot.

### UI structure

`src/App.tsx` owns top-level state (current page, active theme, `showValues` privacy mask,
accounts/boxes/cards/installments) and does simple string-based page routing — no router library.
Pages live in `src/pages/*Page.tsx`, each takes its slice of data plus `onBack`/`onRefresh` callbacks
and calls straight into `src/api/*`. Shared presentational pieces are in `src/components/`. Theme is
applied by setting a `theme-<name>` class on `document.body` (see `src/index.css` for the Wii design
tokens); adding a new theme means adding a CSS variant, not new component trees.

### Path alias

`@/*` maps to `src/*` (configured in both `tsconfig.json` and `vite.config.ts`) — use it for
cross-directory imports instead of long relative paths.
