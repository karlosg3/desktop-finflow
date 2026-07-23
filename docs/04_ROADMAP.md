# Implementation Roadmap & Action Plan

> Checkboxes updated to reflect actual implementation state as of 2026-07-22 (previously left
> unchecked even after the corresponding work shipped). See `00_CURRENT_STATE.md` for the detailed
> as-built breakdown this roadmap summarizes.

## Phase 1: Environment & Foundation Setup
- [x] Project documentation (`docs/01_ARCHITECTURE.md`–`04_ROADMAP.md`, plus `00_CURRENT_STATE.md`
      and `05_MIGRATION_WORKFLOW.md`).
- [x] `deno.json` with Deno Desktop task definitions.
- [x] `.env` / `.env.example` templates for database authentication.

## Phase 2: Database Layer & Data Access
- [x] `src/db/schema.ts` (Drizzle) as schema source of truth, with generated migrations committed
      under `drizzle/`.
- [x] Neon client wiring (`src/db/index.ts`, `@neondatabase/serverless` + `drizzle-orm/neon-http`).
- [x] CRUD API layer for accounts, boxes, cards, transactions, installments, settings
      (`src/api/*.api.ts`).
- [x] In-memory fallback for offline / no-`DATABASE_URL` operation.

## Phase 3: Core Financial Calculation Engines
- [x] Net worth calculation (inline in `DashboardPage.tsx`, not a separate `services/` module as
      originally planned).
- [ ] Financial health / burn-rate gauge — **not implemented**, no calculation or UI exists.
- [x] 12-month installment projection + purchase simulator (`CardsPage.tsx` +
      `InstallmentChart.tsx`).

## Phase 4: Wii UI Engine & Component Modularization
- [x] React components modularized under `src/components/` and `src/pages/`.
- [x] Wii-style channel cards, header, and bottom dock (`WiiChannelCard`, `WiiHeader`, `WiiDock`).
- [x] Theme selector UI + persisted `activeTheme` setting.
- [x] ~~Full multi-theme component styling~~ — **descoped 2026-07-22**. Only the Wii theme is
      fully styled and is now the only documented/supported theme; Xbox 360, PS3, GameCube, and
      Mobile stay switchable but unstyled beyond page background. See `03_WII_UI_SPEC.md`.
- [x] Cash Ledger UI — `TransactionsPage.tsx`, routed from the Dashboard tile.

## Phase 5: Desktop Executable Packaging & Distribution
- [x] `deno task desktop:dev` / `desktop:build` launch the app in a Deno Desktop webview window
      (fixed this session — the tasks previously used an invalid `--include-as-is` flag).
- [ ] Package a standalone binary into `bin/linux|windows|macos` — **not wired up**; the
      `desktop:build` task never passes `-o`/`--output`, so no executable has ever been produced.
- [ ] Test on Windows (only verified on Linux so far).
