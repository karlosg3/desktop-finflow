import {
  pgTable,
  uuid,
  varchar,
  boolean,
  numeric,
  integer,
  date,
  timestamp,
} from 'drizzle-orm/pg-core';

// User Settings & Profile
export const userSettings = pgTable('user_settings', {
  id: uuid('id').primaryKey().defaultRandom(),
  gamertag: varchar('gamertag', { length: 50 }).notNull().default('K4'),
  activeTheme: varchar('active_theme', { length: 30 }).notNull().default('wii'),
  showValues: boolean('show_values').notNull().default(true),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

// Bank Accounts
export const accounts = pgTable('accounts', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 100 }).notNull(),
  balance: numeric('balance', { precision: 12, scale: 2 }).notNull().default('0.00'),
  accountType: varchar('account_type', { length: 30 }).notNull(), // 'checking', 'savings', 'investment'
  color: varchar('color', { length: 50 }).default('from-purple-500 to-indigo-600'),
  icon: varchar('icon', { length: 50 }).default('fa-wallet'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

// NuBank-Style Savings Boxes ("Caixinhas")
export const boxes = pgTable('boxes', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 100 }).notNull(),
  currentAmount: numeric('current_amount', { precision: 12, scale: 2 }).notNull().default('0.00'),
  targetAmount: numeric('target_amount', { precision: 12, scale: 2 }).notNull(),
  yieldRate: varchar('yield_rate', { length: 50 }).default('100% CDI'), // display label only
  annualYieldPct: numeric('annual_yield_pct', { precision: 5, scale: 2 }).notNull().default('13.00'), // drives interest math, see src/lib/interest.ts
  principalDeposited: numeric('principal_deposited', { precision: 12, scale: 2 })
    .notNull()
    .default('0.00'), // net of deposits minus withdrawals, excludes accrued interest
  lastAccrualAt: timestamp('last_accrual_at', { withTimezone: true }).defaultNow(),
  category: varchar('category', { length: 50 }).default('General'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

// Credit & Debit Cards
export const cards = pgTable('cards', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 100 }).notNull(),
  cardType: varchar('card_type', { length: 30 }).notNull().default('credit'), // 'credit' | 'debit'
  balance: numeric('balance', { precision: 12, scale: 2 }).notNull().default('0.00'), // Debit card balance
  creditLimit: numeric('credit_limit', { precision: 12, scale: 2 }).notNull().default('0.00'), // Real bank limit
  userLimit: numeric('user_limit', { precision: 12, scale: 2 }), // Inner custom user limit
  closingDay: integer('closing_day').notNull().default(5),
  dueDay: integer('due_day').notNull().default(12),
  color: varchar('color', { length: 50 }).default('from-purple-700 to-indigo-800'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

// Cash Ledger Transactions
export const transactions = pgTable('transactions', {
  id: uuid('id').primaryKey().defaultRandom(),
  type: varchar('type', { length: 10 }).notNull(), // 'income' | 'expense'
  description: varchar('description', { length: 255 }).notNull(),
  amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
  transactionDate: date('transaction_date').notNull(),
  category: varchar('category', { length: 50 }).notNull(),
  accountId: uuid('account_id').references(() => accounts.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

// Credit Card Installments & Simulated Commitments
export const installments = pgTable('installments', {
  id: uuid('id').primaryKey().defaultRandom(),
  description: varchar('description', { length: 255 }).notNull(),
  cardId: uuid('card_id').references(() => cards.id, { onDelete: 'cascade' }),
  totalAmount: numeric('total_amount', { precision: 12, scale: 2 }).notNull(),
  totalInstallments: integer('total_installments').notNull(),
  remainingInstallments: integer('remaining_installments').notNull(),
  monthlyAmount: numeric('monthly_amount', { precision: 12, scale: 2 }).notNull(),
  category: varchar('category', { length: 50 }).default('General'),
  startDate: date('start_date').notNull().defaultNow(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});
