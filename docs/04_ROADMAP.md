# Implementation Roadmap & Action Plan

## Phase 1: Environment & Foundation Setup (Current)
- [x] Create project documentation plan & specifications (`docs/01_ARCHITECTURE.md`, `02_FUNCTIONAL_SPEC.md`, `03_WII_UI_SPEC.md`, `04_ROADMAP.md`).
- [ ] Create `deno.json` configuration file with Deno task definitions and import mappings.
- [ ] Create `.env` and `.env.example` templates for database authentication.

## Phase 2: Database Layer & Data Access ("Make It Work" Priority #1)
- [ ] Create `db/schema.sql` migration script for Neon PostgreSQL.
- [ ] Create `db/client.ts` Deno PostgreSQL connection module with TLS support.
- [ ] Implement repositories for accounts, boxes, cards, transactions, and installments.
- [ ] Write fallback mock data handler for offline operation.

## Phase 3: Core Financial Calculation Engines
- [ ] Implement `src/services/netWorth.ts` (Calculates liquid assets minus card liabilities).
- [ ] Implement `src/services/healthMeter.ts` (Burn rate gauge ratio calculation).
- [ ] Implement `src/services/installmentSimulator.ts` (12-month projections engine for Chart.js).

## Phase 4: Wii UI Engine & Component Modularization ("Wii-like UI" Priority #2)
- [ ] Modularize React components from `docs/finflow_multi_console_mobile_app.html`.
- [ ] Build 3x4 Wii Channel Grid view (`src/ui/components/WiiGrid.tsx`).
- [ ] Build Wii Channel Modal containers (`src/ui/components/WiiChannelModal.tsx`).
- [ ] Build Wii Clock & Bottom Navigation Dock.
- [ ] Wire multi-theme provider for Wii, Xbox 360, PS3, GameCube, and Mobile interfaces.

## Phase 5: Desktop Executable Packaging & Distribution
- [ ] Test application build on Linux and Windows.
- [ ] Package standalone Deno Desktop binaries (`deno compile`).
