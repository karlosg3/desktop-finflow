-- FinFlow Relational PostgreSQL Schema for Neon Serverless DB

-- User Settings & Profile
CREATE TABLE IF NOT EXISTS user_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gamertag VARCHAR(50) NOT NULL DEFAULT 'MasterChief_Mii',
    active_theme VARCHAR(30) NOT NULL DEFAULT 'wii',
    show_values BOOLEAN NOT NULL DEFAULT true,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Bank Accounts
CREATE TABLE IF NOT EXISTS accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    balance NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    account_type VARCHAR(30) NOT NULL, -- 'checking', 'savings', 'investment'
    color VARCHAR(50) DEFAULT 'from-purple-500 to-indigo-600',
    icon VARCHAR(50) DEFAULT 'fa-wallet',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- NuBank-Style Savings Boxes ("Caixinhas")
CREATE TABLE IF NOT EXISTS boxes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    current_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    target_amount NUMERIC(12, 2) NOT NULL,
    yield_rate VARCHAR(50) DEFAULT '100% CDI',
    category VARCHAR(50) DEFAULT 'General',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Credit Cards
CREATE TABLE IF NOT EXISTS cards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    credit_limit NUMERIC(12, 2) NOT NULL,
    closing_day INT NOT NULL CHECK (closing_day BETWEEN 1 AND 31),
    due_day INT NOT NULL CHECK (due_day BETWEEN 1 AND 31),
    color VARCHAR(50) DEFAULT 'from-purple-700 to-indigo-800',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Cash Ledger Transactions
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

-- Credit Card Installments & Simulated Commitments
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
