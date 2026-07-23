import { useState, FormEvent } from 'react';
import { Box, CreateBoxDTO } from '../interfaces';
import { createBox, depositToBox, withdrawFromBox, deleteBox } from '../api';
import { projectBox, NUBOX_DEFAULT_ANNUAL_YIELD_PCT, PROJECTION_HORIZONS_DAYS } from '../lib/interest';

interface BoxesPageProps {
  boxes: Box[];
  showValues: boolean;
  onBack: () => void;
  onRefresh: () => void;
}

export function BoxesPage({ boxes, showValues, onBack, onRefresh }: BoxesPageProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [category, setCategory] = useState('Safety');

  const formatCurrency = (val: number) => {
    if (!showValues) return '$••••••';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  const totalCurrent = boxes.reduce((acc, b) => acc + (b.currentAmount || 0), 0);
  const totalPrincipal = boxes.reduce((acc, b) => acc + (b.principalDeposited || 0), 0);
  const totalGained = Math.max(0, totalCurrent - totalPrincipal);
  const aggregateProjections = PROJECTION_HORIZONS_DAYS.map((days) => ({
    days,
    amount: boxes.reduce((sum, b) => {
      const proj = projectBox(b.currentAmount, b.annualYieldPct || NUBOX_DEFAULT_ANNUAL_YIELD_PCT);
      return sum + (proj.find((p) => p.days === days)?.amount ?? b.currentAmount);
    }, 0),
  }));

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!name || !targetAmount) return;

    const dto: CreateBoxDTO = {
      name,
      currentAmount: parseFloat(currentAmount) || 0,
      targetAmount: parseFloat(targetAmount) || 1000,
      yieldRate: '100% CDI',
      annualYieldPct: NUBOX_DEFAULT_ANNUAL_YIELD_PCT,
      category,
    };

    await createBox(dto);
    setName('');
    setTargetAmount('');
    setCurrentAmount('');
    setIsModalOpen(false);
    onRefresh();
  };

  const handleDeposit = async (box: Box) => {
    const amountStr = prompt(`Deposit funds into ${box.name} ($):`, '100');
    if (!amountStr) return;
    const addVal = parseFloat(amountStr);
    if (isNaN(addVal) || addVal <= 0) return;

    await depositToBox(box.id, addVal);
    onRefresh();
  };

  const handleWithdraw = async (box: Box) => {
    const amountStr = prompt(`Withdraw funds from ${box.name} ($, max ${box.currentAmount.toFixed(2)}):`, '100');
    if (!amountStr) return;
    const withdrawVal = parseFloat(amountStr);
    if (isNaN(withdrawVal) || withdrawVal <= 0) return;

    await withdrawFromBox(box.id, withdrawVal);
    onRefresh();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this savings box?')) {
      await deleteBox(id);
      onRefresh();
    }
  };

  return (
    <div className="wii-channel p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 mb-6 border-b border-slate-300 gap-4">
        <h2 className="text-2xl font-black uppercase text-purple-600 flex items-center gap-2">
          <i className="fa-solid fa-box-archive"></i> Nu-Boxes ("Caixinhas") ({boxes.length})
        </h2>
        <div className="flex gap-3">
          <button
            onClick={() => setIsModalOpen(true)}
            className="wii-button px-4 py-2 rounded-2xl font-bold text-sm text-purple-600"
          >
            <i className="fa-solid fa-plus mr-1.5"></i> Create Caixinha
          </button>
          <button onClick={onBack} className="wii-button px-4 py-2 rounded-2xl font-bold text-sm">
            <i className="fa-solid fa-house mr-1.5"></i> Back to Wii Menu
          </button>
        </div>
      </div>

      {/* Aggregate summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200">
          <span className="text-xs font-black uppercase text-purple-600">Total Added</span>
          <p className="text-xl font-black text-purple-800 mt-1">{formatCurrency(totalPrincipal)}</p>
        </div>
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
          <span className="text-xs font-black uppercase text-emerald-600">Total Gained (Interest)</span>
          <p className="text-xl font-black text-emerald-700 mt-1">+{formatCurrency(totalGained)}</p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200">
          <span className="text-xs font-black uppercase text-slate-600">Current Total</span>
          <p className="text-xl font-black text-slate-800 mt-1">{formatCurrency(totalCurrent)}</p>
        </div>
      </div>

      {/* Forward projections */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-md mb-8">
        <span className="text-xs font-black uppercase text-slate-500">
          Projected Total (at {NUBOX_DEFAULT_ANNUAL_YIELD_PCT}% p.a., gross of tax, no new deposits)
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-3">
          {aggregateProjections.map((p) => (
            <div key={p.days} className="text-center">
              <p className="text-xs font-bold text-slate-400">{p.days} days</p>
              <p className="text-lg font-black text-purple-700">{formatCurrency(p.amount)}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {boxes.map((b) => {
          const pct = Math.min(100, Math.round((b.currentAmount / b.targetAmount) * 100));
          const gained = Math.max(0, b.currentAmount - b.principalDeposited);
          return (
            <div
              key={b.id}
              className="p-5 rounded-2xl bg-white border border-slate-200 shadow-md relative group"
            >
              <button
                onClick={() => handleDelete(b.id)}
                className="absolute top-3 right-3 w-7 h-7 rounded-full bg-slate-100 hover:bg-rose-600 hover:text-white flex items-center justify-center text-slate-400 text-xs transition"
                title="Delete Box"
              >
                <i className="fa-solid fa-trash"></i>
              </button>
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-black uppercase text-purple-600 bg-purple-100 px-2.5 py-0.5 rounded-full">
                  {b.yieldRate}
                </span>
                <span className="text-xs font-bold text-slate-400 mr-6">{b.category}</span>
              </div>
              <h3 className="font-black text-lg text-slate-800">{b.name}</h3>
              <p className="text-2xl font-black text-purple-700 my-2">
                {formatCurrency(b.currentAmount)}
              </p>
              <p className="text-xs font-bold text-emerald-600 -mt-1 mb-2">
                +{formatCurrency(gained)} earned so far
              </p>
              <p className="text-xs font-bold text-slate-500 mb-2">
                Target: {formatCurrency(b.targetAmount)} ({pct}%)
              </p>
              <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden mb-4">
                <div
                  className="bg-purple-600 h-3 rounded-full transition-all"
                  style={{ width: `${pct}%` }}
                ></div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleDeposit(b)}
                  className="wii-button py-2 rounded-xl text-xs font-extrabold text-purple-700"
                >
                  + Deposit
                </button>
                <button
                  onClick={() => handleWithdraw(b)}
                  className="wii-button py-2 rounded-xl text-xs font-extrabold text-rose-600"
                >
                  − Withdraw
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Box Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border-4 border-purple-300 shadow-2xl">
            <h3 className="text-xl font-black text-slate-800 mb-4">Create Nu-Box Container</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  Container Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vacation Fund"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  Target Savings Goal ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="5000.00"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  Initial Amount ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="1000.00"
                  value={currentAmount}
                  onChange={(e) => setCurrentAmount(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none focus:border-purple-500"
                >
                  <option value="Safety">Safety</option>
                  <option value="Travel">Travel</option>
                  <option value="Gadgets">Gadgets</option>
                  <option value="General">General</option>
                </select>
              </div>

              <p className="text-xs text-slate-400 font-bold">
                Yields {NUBOX_DEFAULT_ANNUAL_YIELD_PCT}% p.a. (100% CDI), compounded daily.
              </p>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="wii-button flex-1 py-3 rounded-xl font-extrabold text-sm text-purple-600"
                >
                  Create Caixinha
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
