import { useState, useEffect } from 'react';

interface Account {
  id: string;
  name: string;
  balance: number;
  type: string;
  color: string;
  icon: string;
}

interface Box {
  id: string;
  name: string;
  currentAmount: number;
  targetAmount: number;
  yieldRate: string;
  category: string;
}

interface Card {
  id: string;
  name: string;
  limit: number;
  closingDay: number;
  dueDay: number;
  color: string;
}

interface Installment {
  id: string;
  description: string;
  cardId: string;
  totalAmount: number;
  totalInstallments: number;
  remainingInstallments: number;
  monthlyAmount: number;
  category: string;
}

const INITIAL_ACCOUNTS: Account[] = [
  {
    id: 'acc-1',
    name: 'NuBank Main',
    balance: 3450.0,
    type: 'checking',
    color: 'from-purple-500 to-indigo-600',
    icon: 'fa-building-columns',
  },
  {
    id: 'acc-2',
    name: 'Chase Checking',
    balance: 2180.5,
    type: 'checking',
    color: 'from-blue-500 to-cyan-600',
    icon: 'fa-wallet',
  },
  {
    id: 'acc-3',
    name: 'High Yield Savings',
    balance: 8500.0,
    type: 'savings',
    color: 'from-emerald-500 to-teal-600',
    icon: 'fa-piggy-bank',
  },
];

const INITIAL_BOXES: Box[] = [
  {
    id: 'box-1',
    name: 'Emergency Reserve',
    currentAmount: 5000.0,
    targetAmount: 10000.0,
    yieldRate: '100% CDI',
    category: 'Safety',
  },
  {
    id: 'box-2',
    name: 'Vacation Fund',
    currentAmount: 2400.0,
    targetAmount: 4500.0,
    yieldRate: '100% CDI',
    category: 'Travel',
  },
  {
    id: 'box-3',
    name: 'New Tech Fund',
    currentAmount: 1100.0,
    targetAmount: 1800.0,
    yieldRate: '100% CDI',
    category: 'Gadgets',
  },
];

const INITIAL_CARDS: Card[] = [
  {
    id: 'card-1',
    name: 'NuBank UV Card',
    limit: 6000.0,
    closingDay: 5,
    dueDay: 12,
    color: 'from-purple-700 to-indigo-800',
  },
  {
    id: 'card-2',
    name: 'Amex Gold',
    limit: 10000.0,
    closingDay: 20,
    dueDay: 28,
    color: 'from-amber-600 to-yellow-700',
  },
];

const INITIAL_INSTALLMENTS: Installment[] = [
  {
    id: 'inst-1',
    description: 'iPhone 15 Pro',
    cardId: 'card-1',
    totalAmount: 1200.0,
    totalInstallments: 10,
    remainingInstallments: 6,
    monthlyAmount: 120.0,
    category: 'Electronics',
  },
  {
    id: 'inst-2',
    description: 'Living Room Sofa',
    cardId: 'card-1',
    totalAmount: 900.0,
    totalInstallments: 6,
    remainingInstallments: 4,
    monthlyAmount: 150.0,
    category: 'Home',
  },
  {
    id: 'inst-3',
    description: 'Flight Tickets',
    cardId: 'card-2',
    totalAmount: 800.0,
    totalInstallments: 4,
    remainingInstallments: 2,
    monthlyAmount: 200.0,
    category: 'Travel',
  },
];

export default function App() {
  const [theme, setTheme] = useState<'wii' | 'xbox360' | 'ps3' | 'gamecube' | 'mobile'>('wii');
  const [showValues, setShowValues] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>('grid');

  const [accounts] = useState<Account[]>(INITIAL_ACCOUNTS);
  const [boxes] = useState<Box[]>(INITIAL_BOXES);
  const [cards] = useState<Card[]>(INITIAL_CARDS);
  const [installments] = useState<Installment[]>(INITIAL_INSTALLMENTS);

  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    document.body.className = `min-h-screen relative pb-20 theme-${theme} wii-scanlines`;
  }, [theme]);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Net Worth calculation engine: (Liquid accounts + Nu-boxes) - Remaining liabilities
  const totalLiquid = accounts.reduce((acc, a) => acc + a.balance, 0);
  const totalBoxes = boxes.reduce((acc, b) => acc + b.currentAmount, 0);
  const totalLiabilities = installments.reduce(
    (acc, i) => acc + i.remainingInstallments * i.monthlyAmount,
    0
  );
  const netWorth = totalLiquid + totalBoxes - totalLiabilities;

  const formatCurrency = (val: number) => {
    if (!showValues) return '$••••••';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      {/* Header Bar */}
      <header className="flex flex-col sm:flex-row justify-between items-center pb-6 mb-6 border-b border-slate-300/40 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-sky-500 text-white flex items-center justify-center text-2xl shadow-lg border-2 border-sky-300">
            <i className="fa-solid fa-gamepad"></i>
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">FinFlow Desktop</h1>
            <p className="text-xs font-bold text-sky-600 uppercase tracking-widest">
              Nintendo Wii Channel Mode
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowValues(!showValues)}
            className="wii-button px-4 py-2 rounded-2xl font-bold text-sm flex items-center gap-2"
          >
            <i className={`fa-solid ${showValues ? 'fa-eye-slash' : 'fa-eye'}`}></i>
            <span>{showValues ? 'Hide Values' : 'Show Values'}</span>
          </button>

          <select
            value={theme}
            onChange={(e) =>
              setTheme(e.target.value as 'wii' | 'xbox360' | 'ps3' | 'gamecube' | 'mobile')
            }
            className="wii-button px-4 py-2 rounded-2xl font-bold text-sm cursor-pointer outline-none"
          >
            <option value="wii">Nintendo Wii Theme</option>
            <option value="xbox360">Xbox 360 Theme</option>
            <option value="ps3">PlayStation 3 Theme</option>
            <option value="gamecube">GameCube Theme</option>
            <option value="mobile">Mobile FinTech Theme</option>
          </select>
        </div>
      </header>

      {/* Main Content View */}
      {activeTab === 'grid' ? (
        <main>
          {/* Net Worth Highlight Card */}
          <div className="wii-channel p-6 mb-8 text-center sm:text-left flex flex-col sm:flex-row justify-between items-center gap-4">
            <div>
              <span className="text-xs uppercase tracking-widest font-black text-slate-500">
                Total Net Worth
              </span>
              <h2 className="text-3xl sm:text-5xl font-black text-sky-600 tracking-tight mt-1">
                {formatCurrency(netWorth)}
              </h2>
            </div>
            <div className="flex gap-4 text-center">
              <div className="bg-slate-200/60 p-3 rounded-2xl">
                <p className="text-xs text-slate-500 font-bold">Liquid Cash</p>
                <p className="text-lg font-black text-emerald-600">{formatCurrency(totalLiquid)}</p>
              </div>
              <div className="bg-slate-200/60 p-3 rounded-2xl">
                <p className="text-xs text-slate-500 font-bold">Nu-Boxes</p>
                <p className="text-lg font-black text-purple-600">{formatCurrency(totalBoxes)}</p>
              </div>
              <div className="bg-slate-200/60 p-3 rounded-2xl">
                <p className="text-xs text-slate-500 font-bold">Liabilities</p>
                <p className="text-lg font-black text-rose-600">
                  {formatCurrency(totalLiabilities)}
                </p>
              </div>
            </div>
          </div>

          {/* Wii 3x4 Channel Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div
              className="wii-channel p-6 flex flex-col items-center justify-center text-center cursor-pointer min-h-[160px]"
              onClick={() => setActiveTab('accounts')}
            >
              <i className="fa-solid fa-wallet text-4xl text-sky-500 mb-3"></i>
              <h3 className="font-extrabold text-lg">Bank Accounts</h3>
              <p className="text-xs font-bold text-slate-500 mt-1">
                {accounts.length} Accounts Registered
              </p>
            </div>

            <div
              className="wii-channel p-6 flex flex-col items-center justify-center text-center cursor-pointer min-h-[160px]"
              onClick={() => setActiveTab('boxes')}
            >
              <i className="fa-solid fa-box-archive text-4xl text-purple-500 mb-3"></i>
              <h3 className="font-extrabold text-lg">Nu-Boxes ("Caixinhas")</h3>
              <p className="text-xs font-bold text-slate-500 mt-1">
                {boxes.length} Savings Containers
              </p>
            </div>

            <div
              className="wii-channel p-6 flex flex-col items-center justify-center text-center cursor-pointer min-h-[160px]"
              onClick={() => setActiveTab('cards')}
            >
              <i className="fa-solid fa-credit-card text-4xl text-emerald-500 mb-3"></i>
              <h3 className="font-extrabold text-lg">Cards & Simulator</h3>
              <p className="text-xs font-bold text-slate-500 mt-1">
                {cards.length} Cards | 12-Mo Forecast
              </p>
            </div>

            <div
              className="wii-channel p-6 flex flex-col items-center justify-center text-center cursor-pointer min-h-[160px]"
              onClick={() => setActiveTab('installments')}
            >
              <i className="fa-solid fa-calendar-check text-4xl text-amber-500 mb-3"></i>
              <h3 className="font-extrabold text-lg">Installment Manager</h3>
              <p className="text-xs font-bold text-slate-500 mt-1">
                {installments.length} Active Plans
              </p>
            </div>
          </div>
        </main>
      ) : (
        <div>
          <button
            onClick={() => setActiveTab('grid')}
            className="wii-button px-4 py-2 rounded-2xl font-extrabold mb-6 flex items-center gap-2"
          >
            <i className="fa-solid fa-chevron-left"></i>
            <span>Back to Wii Channel Grid</span>
          </button>
          <div className="wii-channel p-6">
            <h2 className="text-2xl font-black uppercase mb-4">{activeTab} Details</h2>
            <p className="font-bold text-slate-600">Module content view for {activeTab}.</p>
          </div>
        </div>
      )}

      {/* Wii Dock Footer */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-slate-300 px-6 py-3 flex justify-between items-center shadow-2xl">
        <button
          onClick={() => setActiveTab('grid')}
          className="wii-button px-5 py-2 rounded-2xl font-black text-sm text-slate-700"
        >
          Wii Menu
        </button>
        <div className="font-black text-lg text-sky-600 font-mono">{currentTime || '15:38:00'}</div>
        <div className="text-xs font-extrabold text-slate-500 uppercase">FinFlow Deno Desktop</div>
      </footer>
    </div>
  );
}
