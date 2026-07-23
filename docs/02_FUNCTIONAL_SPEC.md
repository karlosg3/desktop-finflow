# Core Functional Business Logic Specification ("Make It Work")

> **Status**: design spec, not a description of current behavior. See `00_CURRENT_STATE.md` for
> what's actually implemented. Notably: the Net Worth engine (§2.1) is implemented as documented;
> the Burn Rate Meter (§2.2) is **not implemented anywhere in the codebase**; the schema below has
> been updated to match `src/db/schema.ts` (the real source of truth), which is now ahead of
> `db/schema.sql` (legacy, unused).

## 1. Relational Database Schema (source of truth: `src/db/schema.ts`)
The PostgreSQL database running on Neon enforces the following relational structure:

```sql
-- User Profile & Active Preferences
CREATE TABLE IF NOT EXISTS user_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gamertag VARCHAR(50) NOT NULL DEFAULT 'MasterChief_Mii',
    active_theme VARCHAR(30) NOT NULL DEFAULT 'wii',
    show_values BOOLEAN NOT NULL DEFAULT true,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Liquid Bank Accounts
CREATE TABLE IF NOT EXISTS accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    balance NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    account_type VARCHAR(30) NOT NULL, -- 'checking', 'savings', 'investment'
    color VARCHAR(50) DEFAULT 'from-purple-500 to-indigo-600',
    icon VARCHAR(50) DEFAULT 'fa-wallet',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Savings Boxes ("Caixinhas")
CREATE TABLE IF NOT EXISTS boxes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    current_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    target_amount NUMERIC(12, 2) NOT NULL,
    yield_rate VARCHAR(50) DEFAULT '100% CDI',
    category VARCHAR(50) DEFAULT 'General',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Credit & Debit Cards
CREATE TABLE IF NOT EXISTS cards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    card_type VARCHAR(30) NOT NULL DEFAULT 'credit', -- 'credit' | 'debit'
    balance NUMERIC(12, 2) NOT NULL DEFAULT 0.00,     -- debit card running balance
    credit_limit NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    user_limit NUMERIC(12, 2),                        -- optional personal cap below credit_limit
    closing_day INT NOT NULL DEFAULT 5,
    due_day INT NOT NULL DEFAULT 12,
    color VARCHAR(50) DEFAULT 'from-purple-700 to-indigo-800',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Direct Cash Ledger
CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type VARCHAR(10) NOT NULL CHECK (type IN ('income', 'expense')),
    description VARCHAR(255) NOT NULL,
    amount NUMERIC(12, 2) NOT NULL,
    transaction_date DATE NOT NULL,
    category VARCHAR(50) NOT NULL,
    account_id UUID REFERENCES accounts(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Credit Card Installments
CREATE TABLE IF NOT EXISTS installments (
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
```

## 2. Calculation Engines

### 2.1 Net Worth Calculation Engine
- **Formula**:
  $$\text{Net Worth} = (\text{Total Account Balances} + \text{Total Nu-Boxes Savings}) - \text{Total Remaining Credit Liabilities}$$
- **Privacy Masking**: When `show_values` is `false`, numerical amounts display as `$••••••`.

### 2.2 Financial Health Bar / Burn Rate Meter (not implemented)
- **Formula**:
  $$\text{Burn Rate Ratio} = \frac{\text{Monthly Direct Expenses} + \text{Active Card Monthly Bills}}{\text{Total Monthly Income}}$$
- **Gauge Levels**:
  - Green (`< 80%` spent): Healthy operating cash flow.
  - Amber (`80% - 100%` spent): High monthly commitment warning.
  - Red (`> 100%` spent): Deficit alert (spending exceeds earnings).

### 2.3 Credit Card 12-Month Future Liabilities & Purchase Simulator
- Computes baseline monthly bills across 12 forward months based on active installments.
- Evaluates prospective simulated purchases:
  $$\text{Monthly Payment} = \frac{\text{Simulated Purchase Total}}{\text{Simulated Installments Count}}$$
- Generates dual-series bar chart data for Chart.js visualizing current baseline vs. baseline + simulated commitment.
