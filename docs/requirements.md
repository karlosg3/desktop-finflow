> **Status**: this is the original Software Requirements Specification, kept for historical
> context. It describes a Deno-native backend (`deno.land/x/postgres`, root-level `main.ts`) that
> was abandoned during migration — the app now runs as a Vite/React SPA with Neon accessed
> directly via Drizzle, packaged by Deno Desktop rather than a hand-rolled Deno backend. It also
> lists a Financial Health Bar (§4.1/FR-1.3) and a Cash Ledger UI (§4.3) that were never built. For
> what's actually implemented today, see `00_CURRENT_STATE.md`; for current architecture, see
> `01_ARCHITECTURE.md`.

Software Requirements Specification (SRS)

FinFlow - Multi-Platform Personal Finance Manager

Document Version: 1.0

Target Platform: Desktop (Linux & Windows) | Mobile (iOS & Android - Future Phase)

Architecture: Single-User Cloud-Synchronized Architecture

1. Executive Summary & Project Goals

FinFlow is a personal financial management application engineered for single-user operation across desktop and mobile devices. The application provides holistic visibility into net worth, multi-account liquid balances, targeted savings goals ("Caixinhas"), recurring and dynamic income/expense tracking, and advanced credit card installment simulation.

Core Objectives:

Single-User Cloud Sync: Seamless state synchronization across Linux, Windows, and mobile devices using a serverless PostgreSQL database (Neon).

Cross-Platform Portability: Desktop client powered by Deno Desktop runtime, designed with a modular codebase enabling future mobile compilation.

Interactive Multi-Theme Engine: Customizable, immersive user experience featuring retro console interfaces (Wii, Xbox 360, PS3, GameCube) and a modern mobile FinTech dashboard.

Predictive Credit Card Modeling: Advanced cash flow modeling to project 12-month future liabilities resulting from installment-based purchases prior to commitment.

2. Technology Stack & System Architecture

                                 ┌────────────────────────┐
                                 │   Neon PostgreSQL DB   │
                                 │  (Serverless Cloud DB) │
                                 └───────────▲────────────┘
                                             │
                                    HTTPS / WSS / TLS
                                             │
               ┌─────────────────────────────┴─────────────────────────────┐
               │                                                           │
┌──────────────┴──────────────┐                             ┌──────────────┴──────────────┐
│  Desktop App (Current)       │                             │   Mobile App (Future)       │
├─────────────────────────────┤                             ├─────────────────────────────┤
│ • Deno Desktop (Linux/Win)  │                             │ • Capacitor / React Native  │
│ • HTML5 / React / Tailwind  │                             │ • Shared TS Logic Core      │
│ • Chart.js / FontAwesome    │                             │ • iOS & Android Builds      │
└─────────────────────────────┘                             └─────────────────────────────┘


2.1 Backend Runtime & Native Desktop

Runtime Environment: Deno (v2.x or later) using TypeScript.

Desktop Wrapper: Deno Desktop shell (e.g., Deno + WebView bindings / Tauri with Deno backend) targetable to:

Windows: .exe standalone binary / MSI installer.

Linux: .AppImage / .deb / native binary.

Database Client: Deno PostgreSQL client (deno-postgres or postgres JS driver) or lightweight ORM (e.g., Drizzle ORM configured for Deno).

2.2 Database Layer

Database Provider: Neon Serverless PostgreSQL.

Connection Method: Secure connection string (postgres://...) via TLS, supporting connection pooling / serverless HTTP driver for low-latency network calls across devices.

2.3 Mobile Port Strategy (Future Phase)

Frontend Core: Shared React / TypeScript UI code component library.

Target Platforms: iOS (.ipa) and Android (.apk / .aab).

Mobile Runtime Bridge: Capacitor JS or React Native webview bridge wrapping the core Deno/TS business logic.

3. Database Schema Requirements

The PostgreSQL schema hosted on Neon must enforce relational integrity and support the following core entities:

-- User Settings & Profile
CREATE TABLE user_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gamertag VARCHAR(50) NOT NULL DEFAULT 'MasterChief_Mii',
    active_theme VARCHAR(30) NOT NULL DEFAULT 'mobile',
    show_values BOOLEAN NOT NULL DEFAULT true,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Bank Accounts
CREATE TABLE accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    balance NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    account_type VARCHAR(30) NOT NULL, -- 'checking', 'savings', 'investment'
    color VARCHAR(50) DEFAULT 'from-purple-500 to-indigo-600',
    icon VARCHAR(50) DEFAULT 'fa-wallet',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- NuBank-Style Savings Boxes ("Caixinhas")
CREATE TABLE boxes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    current_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    target_amount NUMERIC(12, 2) NOT NULL,
    yield_rate VARCHAR(50) DEFAULT '100% CDI',
    category VARCHAR(50) DEFAULT 'General',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Credit Cards
CREATE TABLE cards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    credit_limit NUMERIC(12, 2) NOT NULL,
    closing_day INT NOT NULL CHECK (closing_day BETWEEN 1 AND 31),
    due_day INT NOT NULL CHECK (due_day BETWEEN 1 AND 31),
    color VARCHAR(50) DEFAULT 'from-purple-700 to-indigo-800',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Cash Ledger Transactions
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type VARCHAR(10) NOT NULL CHECK (type IN ('income', 'expense')),
    description VARCHAR(255) NOT NULL,
    amount NUMERIC(12, 2) NOT NULL,
    transaction_date DATE NOT NULL,
    category VARCHAR(50) NOT NULL,
    account_id UUID REFERENCES accounts(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Credit Card Installments & Simulated Commitments
CREATE TABLE installments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    description VARCHAR(255) NOT NULL,
    card_id UUID REFERENCES cards(id) ON DELETE CASCADE,
    total_amount NUMERIC(12, 2) NOT NULL,
    total_installments INT NOT NULL CHECK (total_installments >= 1),
    remaining_installments INT NOT NULL CHECK (remaining_installments >= 0),
    monthly_amount NUMERIC(12, 2) NOT NULL,
    category VARCHAR(50) DEFAULT 'General',
    start_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);


4. Functional Requirements

4.1 Module 1: Dashboard & Overview

FR-1.1 (Net Worth Display): Calculate and display real-time Total Net Worth:


$$\text{Net Worth} = (\text{Total Liquid Cash in Accounts} + \text{Total Nu-Boxes Savings}) - \text{Total Remaining Card Liabilities}$$

FR-1.2 (Next Due Credit Card Widget): Dynamically determine the next credit card statement due date, displaying card name, bill total, and days remaining until due.

FR-1.3 (Financial Health Bar / Burn Rate Meter): Display a real-time spending gauge comparing total monthly outflows (Direct Expenses + Active Card Installment Bills) against total monthly registered income.

Green (< 80% Spent): Healthy operating cash flow.

Amber (80%–100% Spent): High monthly commitment warning.

Red (> 100% Spent): Deficit alert (spending exceeds earnings).

FR-1.4 (Privacy Toggle): One-click balance masking button to hide sensitive numerical values ($••••••) during public viewing or screen sharing.

4.2 Module 2: Bank Accounts & Nu-Boxes ("Caixinhas")

FR-2.1 (Multi-Bank Balance Management): Register, update, and monitor multiple financial institution accounts (e.g., NuBank, Chase, High-Yield Savings).

FR-2.2 (Nu-Boxes Savings Tracking): Create targeted savings containers with custom goals, yield identifiers (e.g., "100% CDI"), progress bars, and categories.

FR-2.3 (Deposit/Withdraw Simulator): Interactive modal to simulate funds transfers between liquid checking accounts and specific Caixinhas.

4.3 Module 3: Cash Ledger (Income & Expense Tracking)

FR-3.1 (Income/Expense Logging): Input financial records tagged with amount, date, description, category, and target bank account.

FR-3.2 (Ledger Analytics): Table view with sorting and filtering options for tracking monthly cash flow origins and expenditures.

4.4 Module 4: Credit Cards & Future Installments Simulator (Core Feature)

FR-4.1 (Multi-Card Limit Tracking): Support multiple credit cards with distinct closing dates, due dates, and spending limits.

FR-4.2 (Purchase Simulator): Input prospective purchases with customizable terms (1x single payment up to 24x monthly installments).

FR-4.3 (Interactive Impact Forecast): Render a 12-month bar chart (powered by Chart.js) visualizing current monthly card bills overlaid against the simulated purchase to display future cash flow impacts before committing the transaction.

FR-4.4 (Commit Purchase): Option to convert a simulated purchase into an active installment plan saved to the Neon database.

4.5 Module 5: Multi-Console Theme Engine

FR-5.1 (Theme Switching): Instant switching without page reloading between:

Nintendo Wii: 3x4 Channel Grid layout with glossy tiles, Wii pointer indicators, and digital clock dock.

Xbox 360: NXE slanted blade navigation, Xbox Live Gamercard HUD, Gamerscore integration, and guide overlay popup.

PlayStation 3 (PS3): CrossMediaBar (XMB) horizontal navigation with floating frosted glass cards.

GameCube: 3D block geometry layout with indigo and yellow accents.

Mobile Banking App: Modern FinTech mobile layout with a simulated Phone Device Frame toggle.

FR-5.2 (Custom Profile Settings): Allow custom Gamertag input and system data resets.

5. Non-Functional Requirements

5.1 Performance & Latency

Boot Time: Desktop client launch time under 2.0 seconds on standard Windows/Linux environments.

Sync Latency: DB operations to Neon PostgreSQL completed within 300ms under standard broadband connections.

5.2 Security & Data Protection

Environment Configuration: Neon Database credentials stored securely in local .env configuration files or encrypted OS secret storage (Keyring/Credential Manager).

TLS Encryption: All database connections strictly enforced over TLS 1.3 (sslmode=require).

Single-User Scope: Local authentication or token guard to ensure single-owner data isolation.

5.3 Cross-Platform Compatibility

OS Versions:

Windows: Windows 10 and Windows 11 (64-bit).

Linux: Ubuntu 22.04 LTS+, Fedora 38+, Arch Linux.

Mobile (Future): Android 10+ and iOS 15+.

Screen Resolution Adaptability: Fluid UI scaling from standard desktop resolutions ($1920 \times 1080$) down to mobile viewports ($375 \times 812$).

6. Implementation Roadmap & Phases

Phase 1: Local Deno Desktop Shell & Core Engine (Current)

[x] Responsive React frontend prototype with all 5 console UI themes.

[x] Credit card 12-month installment simulator & Chart.js projection engine.

[x] Financial Health Bar calculations and Nu-Boxes progress tracking.

Phase 2: Deno Backend & Neon DB Integration

[ ] Implement Deno backend service using postgres driver connected to Neon Database URL.

[ ] Create database migration scripts for auto-provisioning tables.

[ ] Implement sync service with offline cache handling for seamless cross-device state updates.

[ ] Package Deno Desktop executable for Windows (.exe) and Linux (.AppImage).

Phase 3: Mobile Application Port

[ ] Adapt UI components into Capacitor / React Native container.

[ ] Integrate mobile platform gestures (swipeable cards, bottom sheet drawers).

[ ] Build & sign binary packages for Android and iOS devices.

7. Development Quickstart (Deno Environment Setup)

# 1. Install Deno (if not already installed)
# Windows (PowerShell)
irm https://deno.land/install.ps1 | iex

# Linux (Terminal)
curl -fsSL https://deno.land/install.sh | sh

# 2. Set environment variables (.env)
DATABASE_URL="postgres://user:password@ep-cool-name.us-east-2.aws.neon.tech/finflow?sslmode=require"

# 3. Run the development application
deno run --allow-net --allow-env --allow-read main.ts
