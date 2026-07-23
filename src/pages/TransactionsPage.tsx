import { useState, FormEvent } from 'react';
import { Account, Card, Installment, Transaction, CreateTransactionDTO } from '../interfaces';
import { createTransaction, deleteTransaction } from '../api';
import { buildNextCardDueTimeline } from '../lib/cardDue';

interface TransactionsPageProps {
  transactions: Transaction[];
  accounts: Account[];
  cards?: Card[];
  installments?: Installment[];
  showValues: boolean;
  onBack: () => void;
  onRefresh: () => void;
}

interface LedgerRow {
  id: string;
  type: 'income' | 'expense';
  description: string;
  amount: number;
  date: string;
  category: string;
  accountId: string;
  virtual: boolean;
}

const CATEGORIES = [
  'Salary',
  'Freelance',
  'Food',
  'Utilities',
  'Transport',
  'Entertainment',
  'Shopping',
  'Health',
  'Other',
];

export function TransactionsPage({
  transactions,
  accounts,
  cards = [],
  installments = [],
  showValues,
  onBack,
  onRefresh,
}: TransactionsPageProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [category, setCategory] = useState('Food');
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');

  const formatCurrency = (val: number) => {
    if (!showValues) return '$••••••';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  // Committed Card Simulator plans are real rows in `installments`, not `transactions` — merge
  // their next due bill in here as read-only virtual ledger lines rather than duplicating writes.
  const virtualRows: LedgerRow[] = buildNextCardDueTimeline(cards, installments, 1).flatMap(
    (occ) =>
      occ.installments.map((inst) => ({
        id: `virtual-${inst.id}`,
        type: 'expense' as const,
        description: `${inst.description} (${occ.cardName} installment)`,
        amount: inst.monthlyAmount,
        date: occ.dueDate.toISOString().slice(0, 10),
        category: 'Card Payment',
        accountId: '',
        virtual: true,
      }))
  );

  const realRows: LedgerRow[] = transactions.map((t) => ({ ...t, virtual: false }));

  const sortedTransactions = [...realRows, ...virtualRows].sort((a, b) =>
    a.date < b.date ? 1 : -1
  );

  const accountName = (id: string) =>
    accounts.find((a) => a.id === id)?.name || (id ? 'Unknown Account' : 'Card Simulator');

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!description || !amount) return;

    const dto: CreateTransactionDTO = {
      type,
      description,
      amount: parseFloat(amount) || 0,
      date,
      category,
      accountId,
    };

    await createTransaction(dto);
    setDescription('');
    setAmount('');
    setIsModalOpen(false);
    onRefresh();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this transaction?')) {
      await deleteTransaction(id);
      onRefresh();
    }
  };

  return (
    <div className="wii-channel p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 mb-6 border-b border-slate-300 gap-4">
        <h2 className="text-2xl font-black uppercase text-indigo-600 flex items-center gap-2">
          <i className="fa-solid fa-receipt"></i> Cash Ledger ({transactions.length})
        </h2>
        <div className="flex gap-3">
          <button
            onClick={() => setIsModalOpen(true)}
            className="wii-button px-4 py-2 rounded-2xl font-bold text-sm text-indigo-600"
          >
            <i className="fa-solid fa-plus mr-1.5"></i> Add Transaction
          </button>
          <button onClick={onBack} className="wii-button px-4 py-2 rounded-2xl font-bold text-sm">
            <i className="fa-solid fa-house mr-1.5"></i> Back to Wii Menu
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {sortedTransactions.length === 0 && (
          <p className="text-center text-slate-400 font-bold py-8">No transactions logged yet.</p>
        )}
        {sortedTransactions.map((tx) => {
          const isIncome = tx.type === 'income';
          return (
            <div
              key={tx.id}
              className="p-4 rounded-2xl bg-white border border-slate-200 shadow-md flex justify-between items-center gap-4"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${
                    isIncome ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                >
                  <i className={`fa-solid ${isIncome ? 'fa-arrow-down' : 'fa-arrow-up'}`}></i>
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-800 flex items-center gap-2">
                    {tx.description}
                    {tx.virtual && (
                      <span className="text-[9px] font-black uppercase bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
                        Simulated Plan
                      </span>
                    )}
                  </h3>
                  <p className="text-xs font-bold text-slate-500">
                    {tx.date} · {tx.category} · {accountName(tx.accountId)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <p
                  className={`text-lg font-black ${isIncome ? 'text-emerald-600' : 'text-rose-600'}`}
                >
                  {isIncome ? '+' : '-'}
                  {formatCurrency(tx.amount)}
                </p>
                {!tx.virtual && (
                  <button
                    onClick={() => handleDelete(tx.id)}
                    className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-rose-600 hover:text-white flex items-center justify-center text-slate-400 text-xs transition"
                    title="Delete Transaction"
                  >
                    <i className="fa-solid fa-trash"></i>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Transaction Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border-4 border-indigo-300 shadow-2xl">
            <h3 className="text-xl font-black text-slate-800 mb-4">Log Transaction</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setType('income')}
                  className={`py-2.5 rounded-xl font-extrabold text-xs transition border ${
                    type === 'income'
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : 'bg-slate-100 text-slate-700 border-slate-300'
                  }`}
                >
                  Income
                </button>
                <button
                  type="button"
                  onClick={() => setType('expense')}
                  className={`py-2.5 rounded-xl font-extrabold text-xs transition border ${
                    type === 'expense'
                      ? 'bg-rose-600 text-white border-rose-700'
                      : 'bg-slate-100 text-slate-700 border-slate-300'
                  }`}
                >
                  Expense
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Description</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Supermarket Grocery"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Amount ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="79.99"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Account</label>
                  <select
                    value={accountId}
                    onChange={(e) => setAccountId(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none"
                  >
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="wii-button flex-1 py-3 rounded-xl font-extrabold text-sm text-indigo-600"
                >
                  Save Transaction
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="wii-button px-5 py-3 rounded-xl font-extrabold text-sm text-slate-600"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
