import { updateSettings } from './settings.api';
import { createAccount } from './account.api';
import { createBox } from './box.api';
import { createCard } from './card.api';
import { createInstallment } from './installment.api';
import { createTransaction } from './transaction.api';

export interface SeedResult {
  success: boolean;
  message: string;
  user: { gamertag: string; activeTheme: string };
  counts: {
    accounts: number;
    boxes: number;
    cards: number;
    installments: number;
    transactions: number;
  };
}

export const seedDatabaseViaApi = async (): Promise<SeedResult> => {
  console.log('[Seed API] Seeding database via API service endpoints...');

  // 1. Insert/Update User Settings
  const user = await updateSettings({
    gamertag: 'K4',
    activeTheme: 'wii',
    showValues: true,
  });

  // 2. Seed Initial Bank Accounts
  const acc1 = await createAccount({
    name: 'NuBank Main',
    balance: 3450.0,
    type: 'checking',
    color: 'from-purple-500 to-indigo-600',
    icon: 'fa-building-columns',
  });
  const acc2 = await createAccount({
    name: 'Chase Checking',
    balance: 2180.5,
    type: 'checking',
    color: 'from-blue-500 to-cyan-600',
    icon: 'fa-wallet',
  });
  const acc3 = await createAccount({
    name: 'High Yield Savings',
    balance: 8500.0,
    type: 'savings',
    color: 'from-emerald-500 to-teal-600',
    icon: 'fa-piggy-bank',
  });

  // 3. Seed Nu-Boxes ("Caixinhas")
  await createBox({
    name: 'Emergency Reserve',
    currentAmount: 5000.0,
    targetAmount: 10000.0,
    yieldRate: '100% CDI',
    category: 'Safety',
  });
  await createBox({
    name: 'Vacation Fund',
    currentAmount: 2400.0,
    targetAmount: 4500.0,
    yieldRate: '100% CDI',
    category: 'Travel',
  });
  await createBox({
    name: 'New Tech Fund',
    currentAmount: 1100.0,
    targetAmount: 1800.0,
    yieldRate: '100% CDI',
    category: 'Gadgets',
  });

  // 4. Seed Credit Cards
  const card1 = await createCard({
    name: 'NuBank UV Card',
    cardType: 'credit',
    limit: 6000.0,
    userLimit: 4500.0,
    closingDay: 5,
    dueDay: 12,
    color: 'from-purple-700 to-indigo-800',
  });
  const card2 = await createCard({
    name: 'Amex Gold',
    cardType: 'credit',
    limit: 10000.0,
    userLimit: 8000.0,
    closingDay: 20,
    dueDay: 28,
    color: 'from-amber-600 to-yellow-700',
  });

  // 5. Seed Credit Card Installment Plans
  await createInstallment({
    description: 'iPhone 15 Pro',
    cardId: card1.id,
    totalAmount: 1200.0,
    totalInstallments: 10,
    remainingInstallments: 6,
    monthlyAmount: 120.0,
    category: 'Electronics',
  });
  await createInstallment({
    description: 'Living Room Sofa',
    cardId: card1.id,
    totalAmount: 900.0,
    totalInstallments: 6,
    remainingInstallments: 4,
    monthlyAmount: 150.0,
    category: 'Home',
  });
  await createInstallment({
    description: 'Flight Tickets',
    cardId: card2.id,
    totalAmount: 800.0,
    totalInstallments: 4,
    remainingInstallments: 2,
    monthlyAmount: 200.0,
    category: 'Travel',
  });

  // 6. Seed Ledger Transactions
  await createTransaction({
    type: 'income',
    description: 'Monthly Salary',
    amount: 4200.0,
    date: '2026-07-01',
    category: 'Salary',
    accountId: acc1.id,
  });
  await createTransaction({
    type: 'income',
    description: 'Freelance Work',
    amount: 650.0,
    date: '2026-07-05',
    category: 'Freelance',
    accountId: acc2.id,
  });
  await createTransaction({
    type: 'expense',
    description: 'Supermarket Grocery',
    amount: 240.3,
    date: '2026-07-08',
    category: 'Food',
    accountId: acc1.id,
  });
  await createTransaction({
    type: 'expense',
    description: 'Internet Bill',
    amount: 79.99,
    date: '2026-07-10',
    category: 'Utilities',
    accountId: acc3.id,
  });

  return {
    success: true,
    message: 'User profile (K4) and financial seed data inserted successfully via API!',
    user: {
      gamertag: user.gamertag,
      activeTheme: user.activeTheme,
    },
    counts: {
      accounts: 3,
      boxes: 3,
      cards: 2,
      installments: 3,
      transactions: 4,
    },
  };
};
