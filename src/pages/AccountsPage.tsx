import { useState, FormEvent } from 'react';
import { Account, CreateAccountDTO } from '../interfaces';
import { createAccount, deleteAccount } from '../api';

interface AccountsPageProps {
  accounts: Account[];
  showValues: boolean;
  onBack: () => void;
  onRefresh: () => void;
}

export function AccountsPage({ accounts, showValues, onBack, onRefresh }: AccountsPageProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [balance, setBalance] = useState('');
  const [type, setType] = useState<'checking' | 'savings' | 'investment'>('checking');

  const formatCurrency = (val: number) => {
    if (!showValues) return '$••••••';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!name || !balance) return;

    const dto: CreateAccountDTO = {
      name,
      balance: parseFloat(balance) || 0,
      type,
      color:
        type === 'checking'
          ? 'from-purple-500 to-indigo-600'
          : type === 'savings'
            ? 'from-emerald-500 to-teal-600'
            : 'from-amber-500 to-orange-600',
      icon:
        type === 'checking' ? 'fa-wallet' : type === 'savings' ? 'fa-piggy-bank' : 'fa-chart-line',
    };

    await createAccount(dto);
    setName('');
    setBalance('');
    setIsModalOpen(false);
    onRefresh();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to remove this account?')) {
      await deleteAccount(id);
      onRefresh();
    }
  };

  return (
    <div className="wii-channel p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 mb-6 border-b border-slate-300 gap-4">
        <h2 className="text-2xl font-black uppercase text-sky-600 flex items-center gap-2">
          <i className="fa-solid fa-wallet"></i> Bank Accounts ({accounts.length})
        </h2>
        <div className="flex gap-3">
          <button
            onClick={() => setIsModalOpen(true)}
            className="wii-button px-4 py-2 rounded-2xl font-bold text-sm text-sky-600"
          >
            <i className="fa-solid fa-plus mr-1.5"></i> Add Account
          </button>
          <button onClick={onBack} className="wii-button px-4 py-2 rounded-2xl font-bold text-sm">
            <i className="fa-solid fa-chevron-left mr-1.5"></i> Back to Wii Menu
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {accounts.map((acc) => (
          <div
            key={acc.id}
            className={`p-5 rounded-2xl text-white bg-gradient-to-r ${
              acc.color || 'from-sky-500 to-blue-600'
            } shadow-lg relative group`}
          >
            <button
              onClick={() => handleDelete(acc.id)}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/20 hover:bg-rose-600 flex items-center justify-center text-white text-xs transition"
              title="Delete Account"
            >
              <i className="fa-solid fa-trash"></i>
            </button>
            <div className="flex justify-between items-center mb-4">
              <i className={`fa-solid ${acc.icon || 'fa-wallet'} text-2xl`}></i>
              <span className="text-xs uppercase font-extrabold px-2.5 py-1 bg-white/20 rounded-full mr-8">
                {acc.type}
              </span>
            </div>
            <h3 className="font-extrabold text-xl">{acc.name}</h3>
            <p className="text-2xl font-black mt-2">{formatCurrency(acc.balance)}</p>
          </div>
        ))}
      </div>

      {/* Add Account Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border-4 border-sky-300 shadow-2xl">
            <h3 className="text-xl font-black text-slate-800 mb-4">Create Bank Account</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Account Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chase Checking"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  Initial Balance ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="2500.00"
                  value={balance}
                  onChange={(e) => setBalance(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Account Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as Account['type'])}
                  className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none focus:border-sky-500"
                >
                  <option value="checking">Checking</option>
                  <option value="savings">Savings</option>
                  <option value="investment">Investment</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="wii-button flex-1 py-3 rounded-xl font-extrabold text-sm text-sky-600"
                >
                  Create Account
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
