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
  databaseMode: 'not-configured'}` — not wired to real DB status). Confirmed working as of this
  session; previously broken (see "Bugs fixed this session" below).
- **Packaged binary**: `bin/linux|windows|macos` are declared as output paths in `deno.json` but
  are currently empty — the `desktop:build` task never passes deno desktop's `-o`/`--output` flag,
  so no standalone executable has ever actually been produced. Running `desktop:build` today just
  launches the app the same way `desktop:dev` does, minus HMR.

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
| Cash Ledger (transactions) | **Not built** | `transactions` table, interface, and full `src/api/transaction.api.ts` CRUD all exist, but **there is no `TransactionsPage` and no route to one** in `App.tsx`. The only way transaction rows get created today is the seed script. This is a real, currently-invisible feature gap, not a stub — the backend is ready, the UI was never written. |
| Financial Health / Burn Rate Meter | **Not built** | Documented in `02_FUNCTIONAL_SPEC.md`/`requirements.md` (green/amber/red gauge on monthly outflow vs. income) but there is no burn-rate calculation or gauge component anywhere in `src/` (confirmed via full-tree search). |
| Multi-console theme engine | **Partially built** | The theme dropdown (`WiiHeader.tsx`) switches `document.body`'s `theme-*` class and persists the choice via `updateSettings`. `src/index.css` defines page-background/text-color rules for `theme-wii`, `theme-xbox360`, `theme-ps3`, and `theme-gamecube`, plus unused utility classes (`.xbox-card-tile`, `.ps3-glass-card`) that no component ever applies. Every card/tile/button in the app hardcodes the `wii-channel`/`wii-button` classes regardless of the active theme, so **only the Wii theme is actually fully styled** — the other three only recolor the page backdrop. **`theme-mobile` has zero CSS rules** — selecting it changes nothing visually. |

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

## Known remaining gaps (not fixed, flagged for a decision)

- No Cash Ledger UI — biggest functional gap vs. the documented feature set.
- No burn-rate/health-meter calculation or UI.
- Theme engine claims ("5-in-1 theme engine") oversell what's implemented — either finish
  per-theme component styling or scope the README/marketing copy down to "Wii theme, with
  experimental theme switching."
- `desktop:build` doesn't actually produce a packaged binary in `bin/`.
- 2 pre-existing `@typescript-eslint/no-explicit-any` lint warnings in `src/api/installment.api.ts`
  and `src/api/transaction.api.ts` (not blocking, not fixed).

## How to run and verify

See `CLAUDE.md` for the full command reference. Quick path:
`pnpm install` → `pnpm build` (or `pnpm dev` for browser mode) → `pnpm db:check` →
`pnpm db:migrate` (once, against your own `DATABASE_URL`) → `pnpm db:seed` (optional demo data) →
`deno task desktop:dev` for the packaged desktop shell.
