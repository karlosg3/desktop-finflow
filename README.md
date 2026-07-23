# FinFlow - Multi-Platform Personal Finance Manager

[![Deno](https://img.shields.io/badge/Deno-v2.9.3-000000?style=flat-square&logo=deno)](https://deno.land/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7+-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3+-61DAFB?style=flat-square&logo=react)](https://react.dev/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-0.38+-C5F74F?style=flat-square)](https://orm.drizzle.team/)
[![Neon Database](https://img.shields.io/badge/Neon-PostgreSQL-00E599?style=flat-square)](https://neon.tech/)
[![pnpm](https://img.shields.io/badge/pnpm-10.28+-F69220?style=flat-square&logo=pnpm)](https://pnpm.io/)

**FinFlow** is a modern personal financial management desktop application for Linux and Windows. It combines a serverless PostgreSQL database backend (Neon) with a **Nintendo Wii-inspired glossy channel grid** interface. A theme switcher for Xbox 360, PS3, GameCube, and Mobile FinTech looks exists in the UI, but only recolors the page background today — see [`docs/00_CURRENT_STATE.md`](docs/00_CURRENT_STATE.md) for what's actually styled per theme.

---

## 🌟 Key Features

- **Single-User Cloud Sync**: Built on Deno and serverless Neon PostgreSQL to sync balances, liquid cash, credit card liabilities, and savings goals across platforms.
- **Wii Channel Grid Interface**: Iconic 3x4 Channel Grid layout with glossy rounded tiles, sky-blue accents (`#00a3e0`), pointer hover scale physics, CRT scanlines, and digital clock dock.
- **Theme Switcher (Wii theme complete, others experimental)**: The Nintendo Wii theme is fully styled. Xbox 360, PlayStation 3, GameCube, and Mobile FinTech can be selected and persist, but currently only change the page background/text color — component-level styling for those themes hasn't been built yet.
- **Real-Time Net Worth Engine**: Calculates Total Net Worth in real time:
  $$\text{Net Worth} = (\text{Liquid Checking/Savings Cash} + \text{Nu-Boxes}) - \text{Credit Card Liabilities}$$
- **12-Month Installment Simulator**: Interactive cash flow projection engine (powered by Chart.js) forecasting prospective purchases before committing transactions.
- **Financial Health & Burn Rate Gauge**: Outflow vs. inflow health meter (Green <80%, Amber 80–100%, Red >100% deficit alert).
- **Privacy Masking**: One-click balance masking button ($••••••$) for public viewing and screen sharing.

---

## 🛠️ Technology Stack

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Runtime** | [Deno v2.9+](https://deno.land/) | Secure TypeScript runtime environment. |
| **Package Manager** | [pnpm v10+](https://pnpm.io/) | Fast, disk space-efficient package manager. |
| **Frontend Framework** | [React 18](https://react.dev/) + [Vite 6](https://vitejs.dev/) | High-performance component UI layer and dev server. |
| **ORM Layer** | [Drizzle ORM](https://orm.drizzle.team/) | Type-safe SQL query builder and migrations framework. |
| **Database** | [Neon Serverless PostgreSQL](https://neon.tech/) | Serverless PostgreSQL database hosted on the cloud. |
| **Styling & Icons** | [Tailwind CSS v3](https://tailwindcss.com/) + FontAwesome 6 | Retro console design system & utility classes. |
| **Linting & Formatting** | [ESLint 9](https://eslint.org/) + [Prettier 3](https://prettier.io/) | Static analysis and automatic code formatting. |

---

## 📁 Project Structure

```
desktop-finance/
├── docs/                             # Architectural specifications & blueprints
│   ├── finflow_multi_console_mobile_app.html # Interactive HTML/React prototype
│   ├── 01_ARCHITECTURE.md            # System setup & database architecture
│   ├── 02_FUNCTIONAL_SPEC.md         # Financial formulas & relational schemas
│   ├── 03_WII_UI_SPEC.md             # Wii design system tokens & theme specs
│   └── 04_ROADMAP.md                 # Implementation roadmap & phase plan
├── db/                               # Raw database migration scripts
│   └── schema.sql                    # SQL DDL table creation script
├── src/                              # Source code
│   ├── db/                           # Drizzle ORM schema & client
│   │   ├── schema.ts                 # Drizzle PostgreSQL schema definitions
│   │   └── index.ts                  # Neon serverless database client
│   ├── App.tsx                       # Main application layout & theme swapper
│   ├── main.tsx                      # Application entry point
│   └── index.css                     # Tailwind CSS imports & Wii visual tokens
├── .env.example                      # Environment variables template
├── .gitignore                        # Git ignore patterns
├── deno.json                         # Deno configuration file
├── drizzle.config.ts                 # Drizzle Kit migration configuration
├── eslint.config.js                  # ESLint flat configuration
├── package.json                      # pnpm dependencies and script definitions
├── postcss.config.js                 # PostCSS configuration
├── tailwind.config.js                # Tailwind CSS custom themes & tokens
├── tsconfig.json                     # TypeScript compiler configuration
└── vite.config.ts                    # Vite build configuration
```

---

## 🚀 Quickstart Guide

### 1. Prerequisites
Ensure you have the following installed on your machine:
- **Node.js**: `v22.x` or later
- **pnpm**: `v10.x` or later (`npm install -g pnpm`)
- **Deno**: `v2.9.x` or later (`curl -fsSL https://deno.land/install.sh | sh`)

### 2. Installation
Clone the repository and install project dependencies with `pnpm`:

```bash
# Clone the repository
git clone https://github.com/your-username/desktop-finance.git
cd desktop-finance

# Install dependencies
pnpm install
```

### 3. Environment Configuration
Create a `.env` file in the root directory based on `.env.example`:

```bash
cp .env.example .env
```

Set your Neon PostgreSQL connection URL inside `.env`:
```env
DATABASE_URL="postgres://user:password@ep-cool-name.us-east-2.aws.neon.tech/finflow?sslmode=require"
ACTIVE_THEME="wii"
GAMERTAG="MasterChief_Mii"
```

---

## 💻 Available Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| **Dev Server** | `pnpm dev` | Starts Vite development server at `http://localhost:3000`. |
| **Build Bundle** | `pnpm build` | Compiles TypeScript and builds production distribution bundle. |
| **Preview Build** | `pnpm preview` | Serves production build locally for verification. |
| **Lint Code** | `pnpm lint` | Runs ESLint 9 checks across all `.ts` and `.tsx` files. |
| **Format Code** | `pnpm format` | Formats code with Prettier (`src/**/*.{ts,tsx,css,json,md}`). |
| **Drizzle Generate** | `pnpm db:generate` | Generates SQL migrations from Drizzle schema definitions. |
| **Drizzle Push** | `pnpm db:push` | Pushes Drizzle schema directly to Neon PostgreSQL database. |
| **Drizzle Studio** | `pnpm db:studio` | Launches interactive web browser GUI to inspect PostgreSQL database. |

---

## 🖥️ Desktop Packaging

Requires [Deno](https://deno.land/) v2.9+ in addition to Node/pnpm. Tasks are defined in `deno.json`.

| Task | Command | Description |
| :--- | :--- | :--- |
| **Dev (HMR)** | `deno task desktop:dev` | Builds the web bundle, then launches the desktop webview shell with hot reload. |
| **Local launch** | `deno task desktop:build` | Builds and launches the desktop shell without HMR (does not produce an installable binary). |
| **Build for Linux** | `deno task desktop:build:linux` | Produces `bin/linux/FinFlow.deb`. Cross-compiles from any host OS. |
| **Build for Windows** | `deno task desktop:build:windows` | Produces `bin/windows/FinFlow.msi`. Cross-compiles from any host OS. |
| **Build for macOS** | `deno task desktop:build:macos` | Produces `bin/macos/FinFlow.dmg`. Must be run **on an actual Mac** (`.dmg` packaging requires `hdiutil`). |
| **Build all platforms** | `deno task desktop:build:all` | Quick sanity build for all 3 platforms at once (default bundle formats, not full installers). |

---

## 📜 Database Schema Summary

The database consists of 6 core entities managed via Drizzle ORM ([src/db/schema.ts](file:///home/k4/KodicX/code/finance-chanel/desktop-finance/src/db/schema.ts)):

1. **`user_settings`**: Stores gamertag profile, active UI theme, and privacy toggles.
2. **`accounts`**: Liquid checking, savings, and investment accounts.
3. **`boxes`**: NuBank-style targeted savings containers ("Caixinhas") with yield tracking.
4. **`cards`**: Credit card limits, closing dates, and statement due dates.
5. **`transactions`**: Cash ledger income and expense entries mapped to bank accounts.
6. **`installments`**: Active credit card installment plans and prospective purchases.

---

## 📄 License

This project is licensed under the MIT License.
