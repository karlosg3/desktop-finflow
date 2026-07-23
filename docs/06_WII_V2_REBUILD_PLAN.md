# Wii Shell Rebuild Plan (v2)

> **Status**: implemented (first pass), 2026-07-22. This supersedes the grid mapping in
> `03_WII_UI_SPEC.md` §1.1 and the header-based chrome described there — the header is gone,
> chrome is footer-only. `03_WII_UI_SPEC.md` §1.2 (glossy tile aesthetic) and §2 (multi-console
> engine, still Wii-only) remain otherwise valid. One change from the original plan: the dock
> clock shipped as a **digital 7-segment LCD readout** (self-hosted DSEG7 font,
> `DigitalClock.tsx`), not the analog clock originally specced in §2 below — a direct call made
> during implementation. §2's analog-clock text is left as the historical record of the
> original ask; treat the digital clock as the current decision.

## 0. Guiding principle

Grid tiles are **launchers only** — icon + label, no embedded stats. Everything currently
shown *on* a tile (balances, due dates, progress bars) moves *inside* the section's own page.
This is a real change from the current `WiiChannelCard` usage, where cards already render
live numbers (net worth, health meter, etc.) directly on the grid — that pattern goes away.

---

## 1. Wii Channel Card (grid tile) redesign

- [ ] Squircle shape: large `border-radius` on all four corners plus slightly curved edges
      (not straight sides) — old-CRT-television silhouette rather than a plain rounded
      rectangle. Prototype with `border-radius` + a subtle `clip-path` superellipse, or an SVG
      mask if CSS alone looks too boxy.
- [ ] Grid stays **3 rows × 4 columns = 12 slots**, matching the existing layout convention.
- [ ] Only 6 slots map to real sections at launch (see §3). The remaining 6 render a **locked/
      static placeholder** state — do not hide or collapse them, the empty slots are part of
      the Wii aesthetic (like uninstalled channels).
- [ ] Locked-tile animation: old-TV effect — CRT power-on flicker, faint scanlines, low-opacity
      static/noise loop, slight chromatic-aberration jitter. Should read as "TV with no signal,"
      not a greyed-out disabled button.
- [ ] Decide now, even if placeholder: what (if anything) eventually fills the other 6 slots, so
      the grid doesn't feel arbitrary. Candidates to consider: Bank Accounts (currently its own
      page but not in your 6), Analytics/Spending trends, Budgets/Goals, Reports/Export,
      Gamertag/Profile. See open question in §6.
- [ ] Hover/press physics carry over from current spec (`scale(1.04)`, glow, inset highlight) —
      keep for unlocked tiles; locked tiles should not respond to hover the same way (maybe a
      "no signal" jiggle instead).

## 2. Footer-only chrome (remove the header)

- [ ] Delete/retire `WiiHeader.tsx` as a top-of-page bar. Anything it currently owns (theme
      dropdown, gamertag display, `showValues` privacy toggle) relocates to the new **Settings
      page** (§5), reached only through the footer's right button — it's no longer visible
      chrome on every screen.
- [ ] Rebuild `WiiDock.tsx` as the sole navigation chrome, fixed to the bottom of the viewport.
- [ ] Two large circular buttons, one on each side of the dock:
  - **Left** — always navigates back to the channel grid (home/menu).
  - **Right** — opens the Settings page.
- [ ] Center of the dock: an **analog clock** (hour/minute/second hands, not the current
      digital `HH:mm:ss` readout — this is a change from `03_WII_UI_SPEC.md` §1.2).
- [ ] Directly beneath the clock: a short sync-status line — e.g. "Synced" (Neon DB reachable)
      vs. "Local data" (in-memory fallback active, matching the existing online-first pattern
      in `src/api/*.api.ts`). Poll `isOnlineDatabaseAvailable()` (or equivalent) on an interval
      to keep this live rather than a static label.
- [ ] Z-index/layering effect: the dock sits *behind* the main body content in stacking order,
      with the body's bottom edge visually overlapping the top of the dock (rounded top corners
      on the body container bleeding down over the dock) — this is the "floats above the dock"
      look real Wii menus have, not a flat bar sitting flush below the content.
- [ ] New `AnalogClock` component (SVG or CSS conic-gradient hands, `requestAnimationFrame` or
      1s interval tick).
- [ ] New (or extended `WiiDock`-internal) sync-status indicator component.

## 3. The six sections (full detail lives inside each page, not on the tile)

### 3.1 Financial Overview
- [ ] Current Net (**debit-only** figure — liquid cash across debit/checking balances; keep
      this distinct from a "true" net worth that nets out card liabilities and Nu-Box savings,
      see open question in §6).
- [ ] Nu-Boxes summary: current amount held across all boxes, with amount *won from interest*
      called out separately in green.
- [ ] Next Card Due preview: bank name, due date, amount (detail lives in §3.6's own page —
      this is a summary card linking there).
- [ ] Current monthly income figure.

### 3.2 Health Gauge
- [ ] Reuse the existing burn-rate formula (`HealthMeterCard.tsx` /
      `02_FUNCTIONAL_SPEC.md` §2.2): `(expenses + active installment bills) / income`, green/
      amber/red thresholds at 80%/100%.
- [ ] Promote it from a Dashboard widget to its own full section — trend view (e.g. last few
      months side by side), not just this-month's single number.
- [ ] Confirm "last month" window: current code filters by *this* month's `YYYY-MM` prefix
      (month-to-date). Your brief says "last month" — clarify whether that means the prior
      completed calendar month, a trailing-30-days window, or the current implementation's
      month-to-date (see §6).

### 3.3 Card Simulator
- [ ] Purchases currently being paid off over time, shown against the selected card.
- [ ] Simulate a new purchase and preview its impact on future monthly balance
      (`InstallmentChart.tsx`-style 12-month projection already exists — extend/reuse).
- [ ] Saved simulations commit as real installments and must count as active expenses
      elsewhere (Health Gauge, Financial Overview, Cash Ledger) — confirm this round-trip
      actually happens end-to-end, not just in the chart.
- [ ] Card selector: choose which card a simulated (and real) purchase is paid with — verify
      current `CardsPage.tsx` simulator already supports multi-card selection; if not, add it.

### 3.4 NuBoxes (detail page)
- [ ] Per-box (and aggregate) breakdown: total money deposited, total interest/yield gained,
      current balance.
- [ ] Forward projections at **15 / 30 / 90 / 365 days**, based on each box's yield rate.
- [ ] Add both **income** (deposit) and **outcome** (withdraw) actions — today's `BoxesPage.tsx`
      only supports deposit, no withdrawal.
- [ ] Schema gap: `boxes.yield_rate` is currently a free-text label (`"100% CDI"`), not a usable
      number. Needs a real numeric rate to drive projections, and a way to distinguish
      "principal added" from "interest earned" (see §4).

### 3.5 CashLedger
- [ ] Static income/expense log — this is largely `TransactionsPage.tsx` today.
- [ ] Committed Card Simulator plans (installments) must be *reflected* here, even though
      they live in a separate `installments` table — decide whether that's a virtual merge at
      render time (installment's monthly bill shown as a read-only recurring ledger line) or
      an actual write into `transactions` on commit (see §4).

### 3.6 Next CardDue
- [ ] Chronological list of upcoming card payments: bank/card name, due date, amount.
- [ ] Project forward using each card's `due_day` + each installment's
      `remaining_installments`, repeating monthly out to a full year — this is a new
      projection engine, distinct from the existing "Installment Manager" list view which only
      shows current outstanding plans, not a dated year-long timeline.

## 4. Schema / data-layer changes required

- [ ] **Boxes**: replace or augment `yield_rate` (text) with a numeric rate usable in a
      compound/simple interest projection formula. Track deposits vs. interest separately —
      either a running `total_deposited` column alongside `current_amount`, or (more
      consistent with the existing per-entity ledger pattern used for `transactions`) a
      lightweight `box_transactions` table logging deposit/withdraw/interest-accrual rows.
- [ ] **Boxes API**: add a withdraw operation to `src/api/box.api.ts` (deposit-only today).
- [ ] **Cash Ledger ↔ Installments**: define and implement how committed simulator plans
      surface in the Cash Ledger view (virtual merge recommended over duplicate writes, to
      avoid double-counting in Health Gauge / Financial Overview calculations).
- [ ] **Next-due projection**: new calculation module (mirrors the existing 12-month baseline
      logic in `InstallmentChart.tsx`, but as a dated list rather than a chart) — likely lives
      in a `services/` or `lib/` module rather than inline in the page component, since both
      Financial Overview's preview and the full Next CardDue page need it.
- [ ] All new/changed persistence follows the existing online-first + in-memory-fallback
      pattern (`isOnlineDatabaseAvailable()` + module-level array) — no new persistence
      strategy, per `CLAUDE.md`.
- [ ] Any schema change goes through the documented Drizzle workflow: edit `src/db/schema.ts`
      → `pnpm db:generate -- --name <x>` → review → `pnpm db:check` → commit schema + migration
      together (`05_MIGRATION_WORKFLOW.md`).

## 5. Settings page (new — replaces header content)

- [ ] Reached only via the footer's right circular button, not a grid tile.
- [ ] Houses what `WiiHeader.tsx` currently owns: theme selector (Wii-only per the existing
      2026-07-22 decision — no work planned here to revive the other 4 themes), gamertag/
      profile, `showValues` privacy toggle.
- [ ] Candidate additions: manual sync/reset controls, DB connection status detail, about/
      version info. Confirm final scope (§6).

## 6. Open questions — resolved 2026-07-22

1. **"Current Net (Debit amount)"** — resolved: use the existing full net-worth formula
   (`02_FUNCTIONAL_SPEC.md` §2.1: liquid accounts + Nu-Boxes − remaining card liabilities), not
   a separate debit-only figure. Implemented in `FinancialOverviewPage.tsx`.
2. **Health Gauge "last month"** — resolved: keep the existing month-to-date behavior
   unchanged. Implemented in `HealthGaugePage.tsx`.
3. **Nu-Box yield/interest** — resolved: 13% p.a. (≈100% CDI as of mid-2026), compounded daily,
   gross of tax. Implemented in `src/lib/interest.ts`; schema gained `annualYieldPct`,
   `principalDeposited`, `lastAccrualAt` on `boxes` (migration `0002_nubox_interest_engine`).
4. **The other 6 grid slots** — resolved: permanent placeholders, no features assigned. They
   render the CRT "no signal" animation with a flickering Wii wordmark (`WiiChannelCard`
   `locked` variant), not "coming soon" text.
5. **Settings page scope** — confirmed as specced; implemented in `SettingsPage.tsx`.

## 7. Suggested build order

1. Shell: remove header, rebuild footer dock (buttons, analog clock, sync status, z-index
   layering) — §2.
2. Grid: squircle tile redesign + CRT locked-state animation, wire 6 real launchers + 6
   placeholders — §1.
3. Settings page split out from the old header — §5.
4. Schema/API extensions: box ledger + numeric yield, ledger↔installment merge, next-due
   projection module — §4.
5. Section pages, in dependency order: Next CardDue and NuBoxes first (new engines from step
   4), then Financial Overview and Health Gauge (consume those engines), then Card Simulator
   and CashLedger (mostly existing pages, extended in place).
