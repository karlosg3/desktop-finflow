import { useState, FormEvent } from 'react';
import { Box, CreateBoxDTO } from '../interfaces';
import { createBox, updateBox, deleteBox } from '../api';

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

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!name || !targetAmount) return;

    const dto: CreateBoxDTO = {
      name,
      currentAmount: parseFloat(currentAmount) || 0,
      targetAmount: parseFloat(targetAmount) || 1000,
      yieldRate: '100% CDI',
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

    await updateBox(box.id, { currentAmount: box.currentAmount + addVal });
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
            <i className="fa-solid fa-chevron-left mr-1.5"></i> Back to Wii Menu
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {boxes.map((b) => {
          const pct = Math.min(100, Math.round((b.currentAmount / b.targetAmount) * 100));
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
              <p className="text-xs font-bold text-slate-500 mb-2">
                Target: {formatCurrency(b.targetAmount)} ({pct}%)
              </p>
              <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden mb-4">
                <div
                  className="bg-purple-600 h-3 rounded-full transition-all"
                  style={{ width: `${pct}%` }}
                ></div>
              </div>
              <button
                onClick={() => handleDeposit(b)}
                className="wii-button w-full py-2 rounded-xl text-xs font-extrabold text-purple-700"
              >
                + Deposit Funds
              </button>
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
