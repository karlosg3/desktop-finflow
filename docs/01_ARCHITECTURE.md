# Architecture & System Setup Specification

## 1. Deno Runtime Configuration (`deno.json`)
The project utilizes Deno v2.x as the primary runtime environment for business logic, database connectivity, and backend services.

```json
{
  "tasks": {
    "dev": "deno run --allow-net --allow-read --allow-env --watch main.ts",
    "db:migrate": "deno run --allow-net --allow-read --allow-env db/migrate.ts",
    "build:desktop": "deno compile --allow-net --allow-read --allow-env --output bin/finflow main.ts"
  },
  "imports": {
    "postgres": "https://deno.land/x/postgres@v0.17.0/mod.ts",
    "dotenv": "https://deno.land/std@0.224.0/dotenv/mod.ts"
  }
}
```

## 2. Directory Structure
```
desktop-finance/
├── docs/                             # Project specifications & prototypes
│   ├── finflow_multi_console_mobile_app.html
│   ├── 01_ARCHITECTURE.md
│   ├── 02_FUNCTIONAL_SPEC.md
│   ├── 03_WII_UI_SPEC.md
│   └── 04_ROADMAP.md
├── db/                               # Database migrations & client
│   ├── schema.sql                    # PostgreSQL schema definition
│   ├── client.ts                     # Deno PostgreSQL connection pool
│   └── migrate.ts                    # Migration runner script
├── src/                              # Business logic core & services
│   ├── services/
│   │   ├── netWorth.ts               # Net worth math engine
│   │   ├── healthMeter.ts            # Financial health gauge logic
│   │   └── installmentSimulator.ts   # 12-month projection calculation engine
│   ├── repositories/                 # Data access layer
│   │   ├── accountRepository.ts
│   │   ├── cardRepository.ts
│   │   ├── boxRepository.ts
│   │   └── transactionRepository.ts
│   └── ui/                           # UI theme providers & component views
│       ├── components/
│       │   ├── WiiGrid.tsx           # Primary 3x4 Wii Channel Layout
│       │   ├── WiiChannelModal.tsx   # Glossy modal container
│       │   ├── InstallmentChart.tsx  # Chart.js forecasting widget
│       │   └── ThemeSelector.tsx     # Theme engine switcher
│       └── themes/
│           ├── wii.css               # Wii Glossy & Pointer styles
│           ├── xbox360.css           # NXE Blade styles
│           ├── ps3.css               # XMB Glass styles
│           ├── gamecube.css          # Indigo Geometry styles
│           └── mobile.css            # FinTech mobile styles
├── .env.example                      # Environment template
├── deno.json                         # Deno configuration & dependencies
├── main.ts                           # Desktop application entry point
└── requirements.md                   # Software Requirements Specification
```

## 3. Database Layer (Neon Serverless PostgreSQL)
- Connection string format: `postgres://<user>:<password>@<endpoint>.neon.tech/<dbname>?sslmode=require`
- TLS 1.3 enforced for all database read/write queries.
- Fallback in-memory storage for offline development when database connection string is unavailable.
