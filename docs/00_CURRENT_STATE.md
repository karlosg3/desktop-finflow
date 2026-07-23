# Current State (as-built)

This is the authoritative snapshot of what FinFlow actually does today, verified directly
against the running code and a live Neon database — not the original design intent. Docs
`01`–`04` and `requirements.md` describe the *original* pre-migration plan (some of it never
built, some of it built differently) and are kept for historical context; where they conflict
with this document, this document is correct. `05_MIGRATION_WORKFLOW.md` is also current and
accurate as written.

Last verified: 2026-07-22.

## What it is

A single-user personal finance tracker: a Vite/React SPA, themed as a Nintendo Wii channel grid,
that runs either in a normal browser (`pnpm dev`) or packaged inside a Deno Desktop webview
(`deno task desktop:dev` / `desktop:build`). Data lives in a Neon (serverless Postgres) database,
accessed straight from the renderer via `@neondatabase/serverless` + Drizzle ORM — the Deno
Desktop layer is a thin static-file server and window shell, not a privileged backend; it does not
proxy database access.

## Runtime modes

- **Browser dev** (`pnpm dev`): plain Vite SPA at `localhost:3000`. `getDesktopStatus()` resolves
  `null`. Confirmed working.
- **Desktop** (`deno task desktop:dev` / `desktop:build`): `desktop/main.ts` builds the Vite
  bundle, opens a `Deno.BrowserWindow`, serves `dist/` over an internal `Deno.serve` handler with
  path-traversal protection and SPA fallback, and binds one host function,
  `getDesktopStatus()` (returns a hardcoded `{runtime: 'deno-desktop', version: '1.0.0',
  databaseMode: 'not-configured'}` — not wired to real DB status).
  **Bug found and fixed this session**: both tasks previously passed only `--allow-read`, with no
  network permission. `Deno.serve()` in `desktop/main.ts` needs `--allow-net` to bind its listener —
  without it, the process starts and the window opens, but the server never comes up, so the webview
  never has anything to navigate to and shows a permanent blank/white screen (confirmed by installing
  and running the packaged Windows `.msi`, and reproduced directly: running the compiled exe printed
  no `Listening on http://...` line and never opened a port, whereas the same binary rebuilt with
  `--allow-net=localhost,127.0.0.1` printed `Listening on http://127.0.0.1:<port>/` immediately).
  All desktop tasks now pass `--allow-net=localhost,127.0.0.1`. This means the previous "confirmed
  working" note about `desktop:dev`/`desktop:build` was wrong — only the window/process launching had
  been checked, not that the UI actually rendered.
- **Packaged binary**: `desktop:build`/`desktop:dev` themselves were left unchanged in terms of not
  passing `-o`/`--output`, so they still just launch the app locally rather than package it (kept
  this way deliberately rather than repurposing an existing task name) — they do now carry the
  `--allow-net` fix above, though. Dedicated tasks exist for real packaged output: `desktop:build:linux`
  → `bin/linux/FinFlow.deb`, `desktop:build:windows` → `bin/windows/FinFlow.msi` (both cross-compile
  from any host OS via `--target`), and `desktop:build:macos` → `bin/macos/FinFlow.dmg` (must run on
  an actual Mac; `.dmg` packaging needs `hdiutil` and cannot be cross-compiled). `desktop:build:all`
  does a quick `--all-targets` sanity build across all 3 platforms using `deno.json`'s
  `desktop.output` defaults. Verified from a Windows host: `desktop:build:linux` and
  `desktop:build:windows` both cross-compiled successfully (`bin/linux/FinFlow.deb`,
  `bin/windows/FinFlow.msi`); `desktop:build:macos` correctly errored with "Building a .dmg requires a
  macOS build host (uses hdiutil)" as expected, since `.dmg` packaging can't be cross-compiled. The
  `--allow-net` fix was verified by rebuilding a scratch binary and running it directly (not yet
  re-verified via a fresh `.msi` install + double-click launch — recommend the user reinstall and
  confirm the UI now renders).

## Data layer

Every entity module in `src/api/*.api.ts` (account, box, card, installment, transaction, settings)
follows the same online-first pattern: try Neon via Drizzle, catch and fall back to a
module-level in-memory array on failure. The in-memory fallback is not persisted and resets on
reload — it exists so the UI still functions with no `DATABASE_URL` configured, not as an offline
sync mechanism.

`src/db/index.ts` resolves `DATABASE_URL` once at module load, from `process.env` (Node/Deno-side)
or `import.meta.env` (Vite-side). **This makes import order load-bearing in standalone Node
scripts** — anything importing the API layer before `dotenv/config` has run will silently get a
`null` `db` and fall through to the in-memory branch with no error. This bit `src/db/seed.ts`
(see below) and is worth remembering before adding new `tsx`-run scripts.

## Database schema (verified against the live DB)

6 tables, all present, migrations applied: `user_settings`, `accounts`, `boxes`, `cards`,
`transactions`, `installments` — see `src/db/schema.ts` (source of truth) and `drizzle/` (2
generated migrations). `cards` includes the newer `card_type` ('credit'|'debit'), `balance`
(debit-card balance), and `user_limit` (a personal cap distinct from the bank's real
`credit_limit`) columns — `db/schema.sql` (legacy) predates these and does not have them; it is
scheduled for removal per `05_MIGRATION_WORKFLOW.md`.

Current row counts in the personal dev DB (seeded for testing): 3 accounts, 3 boxes, 2 cards, 3
installments, 4 transactions, 1 user profile.

## Feature status, by page

| Feature | Status | Notes |
| :--- | :--- | :--- |
| Dashboard / Net Worth | **Built** | `DashboardPage.tsx` computes `netWorth = liquid accounts + box balances − remaining installment liabilities` client-side from loaded data (not a DB view/query). Matches the documented formula, but liabilities only counts open installments — a debit card's own `balance` field and any non-installment credit card balance are not folded into net worth. |
| Bank Accounts | **Built** | Full CRUD (create/list/delete) in `AccountsPage.tsx`, backed by `src/api/account.api.ts`. |
| Nu-Boxes ("Caixinhas") | **Built** | Create/delete/deposit (no withdraw) in `BoxesPage.tsx`. Progress bar vs. target amount. |
| Cards & Purchase Simulator | **Built** | Credit and debit cards, per-card used/available balance math, a purchase simulator that computes monthly impact and can commit it as a real installment plan, and a 12-month Chart.js bar chart (`InstallmentChart.tsx`) of baseline vs. simulated bills. |
| Installment Manager | **Built** | List active plans, pay down one installment at a time, delete a plan. |
| Cash Ledger (transactions) | **Built** | `TransactionsPage.tsx` (income/expense log, per-account, categorized, sorted newest-first), routed from the Dashboard's "Cash Ledger" tile. Create/delete wired to `src/api/transaction.api.ts`. No edit-in-place yet (delete + recreate). |
| Financial Health / Burn Rate Meter | **Built** | `HealthMeterCard.tsx`, computed in `DashboardPage.tsx` as `(this-month expenses + active installment monthly bills) / this-month income`, filtered by transaction date's `YYYY-MM` prefix. Green `<80%`, Amber `80–100%`, Red `>100%`, matching the documented formula. Needs Cash Ledger entries dated in the current month to show a non-zero/non-"no income" reading. |
| Multi-console theme engine | **Wii-only, scoped down** | The theme dropdown (`WiiHeader.tsx`) still switches `document.body`'s `theme-*` class and persists the choice, and `src/index.css` still has page-background rules for Xbox 360/PS3/GameCube plus unused utility classes no component applies — none of that was removed. As of 2026-07-22, README/docs were corrected to stop claiming a finished "5-in-1 engine"; only the Wii theme is documented as supported. See `03_WII_UI_SPEC.md` for the decision record. |

## Bugs found and fixed this session

- `deno.json`'s `desktop:dev`/`desktop:build` tasks passed `--include-as-is=dist`, a flag that
  doesn't exist on the installed `deno desktop` CLI (2.9.3) — every desktop launch failed
  immediately. Fixed to `--include=dist`.
- `eslint.config.js` had no `Deno` global for `desktop/**`, so `pnpm lint` permanently reported 6
  false-positive `no-undef` errors on `desktop/main.ts`. Added a scoped override.
- `src/db/seed.ts` imported the API layer before `dotenv/config`; because ESM evaluates imports in
  textual order, `.env` loaded too late and `db:seed` silently wrote to the in-memory fallback
  while still printing a "success" message with fake counts. Reordered the imports; re-run
  verified real rows landing in Neon.
- All `deno.json` desktop tasks passed only `--allow-read`, with no network permission. The
  `Deno.serve()` call in `desktop/main.ts` needs `--allow-net` to bind its listener; without it the
  process starts and the `Deno.BrowserWindow` opens, but the internal server never comes up, so the
  webview has nothing to navigate to and shows a permanent blank/white screen. Reported after
  installing and launching the packaged Windows `.msi`. Reproduced directly by running a compiled
  binary: no `Listening on http://...` line, no bound port; rebuilding with
  `--allow-net=localhost,127.0.0.1` fixed it immediately. All 6 desktop tasks updated.

## Known remaining gaps (not fixed, flagged for a decision)

- `desktop:build` itself still doesn't produce a packaged binary (kept as a local-launch task by
  decision) — resolved via new dedicated `desktop:build:linux/windows/macos/all` tasks instead, see
  "Runtime modes" above (linux/windows verified working; macos verified to correctly require a
  macOS host).
- 2 pre-existing `@typescript-eslint/no-explicit-any` lint warnings in `src/api/installment.api.ts`
  and `src/api/transaction.api.ts` (not blocking, not fixed).

## How to run and verify

See `CLAUDE.md` for the full command reference. Quick path:
`pnpm install` → `pnpm build` (or `pnpm dev` for browser mode) → `pnpm db:check` →
`pnpm db:migrate` (once, against your own `DATABASE_URL`) → `pnpm db:seed` (optional demo data) →
`deno task desktop:dev` for the packaged desktop shell.
