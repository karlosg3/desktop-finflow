import { Account, Box, Card, Installment, Transaction } from '../interfaces';
import { buildNextCardDueTimeline } from '../lib/cardDue';

interface FinancialOverviewPageProps {
  accounts: Account[];
  boxes: Box[];
  cards: Card[];
  installments: Installment[];
  transactions: Transaction[];
  showValues: boolean;
  onBack: () => void;
  onNavigate: (page: string) => void;
}

export function FinancialOverviewPage({
  accounts,
  boxes,
  cards,
  installments,
  transactions,
  showValues,
  onBack,
  onNavigate,
}: FinancialOverviewPageProps) {
  const formatCurrency = (val: number) => {
    if (!showValues) return '$••••••';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  const totalLiquid = accounts.reduce((acc, a) => acc + (a?.balance || 0), 0);
  const totalBoxes = boxes.reduce((acc, b) => acc + (b?.currentAmount || 0), 0);
  const totalGained = boxes.reduce(
    (acc, b) => acc + Math.max(0, (b?.currentAmount || 0) - (b?.principalDeposited || 0)),
    0
  );
  const totalLiabilities = installments.reduce(
    (acc, i) => acc + (i?.remainingInstallments || 0) * (i?.monthlyAmount || 0),
    0
  );
  const currentNet = totalLiquid + totalBoxes - totalLiabilities;

  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthlyIncome = transactions
    .filter((t) => t?.type === 'income' && t.date?.startsWith(currentMonth))
    .reduce((acc, t) => acc + (t.amount || 0), 0);

  const nextDue = buildNextCardDueTimeline(cards, installments, 12)[0];

  return (
    <div className="wii-channel p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 mb-6 border-b border-slate-300 gap-4">
        <h2 className="text-2xl font-black uppercase text-sky-600 flex items-center gap-2">
          <i className="fa-solid fa-chart-line" /> Financial Overview
        </h2>
        <div className="flex gap-3">
          <button
            onClick={() => onNavigate('accounts')}
            className="wii-button px-4 py-2 rounded-2xl font-bold text-sm text-sky-600"
          >
            <i className="fa-solid fa-wallet mr-1.5" /> Manage Accounts
          </button>
          <button onClick={onBack} className="wii-button px-4 py-2 rounded-2xl font-bold text-sm">
            <i className="fa-solid fa-house mr-1.5" /> Back to Wii Menu
          </button>
        </div>
      </div>

      {/* Current Net */}
      <div className="mb-6 text-center sm:text-left">
        <span className="text-xs uppercase tracking-widest font-black text-slate-500">
          Current Net
        </span>
        <h2 className="text-4xl sm:text-6xl font-black text-sky-600 tracking-tight mt-1">
          {formatCurrency(currentNet)}
        </h2>
        <p className="text-xs font-bold text-slate-500 mt-1">
          Liquid cash + Nu-Boxes − remaining card liabilities
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Nu-Boxes summary */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-md">
          <span className="text-xs font-black uppercase text-purple-600">Nu-Boxes</span>
          <p className="text-2xl font-black text-purple-700 mt-1">{formatCurrency(totalBoxes)}</p>
          <p className="text-xs font-bold text-emerald-600 mt-1">
            +{formatCurrency(totalGained)} won from interest
          </p>
          <button
            onClick={() => onNavigate('nuboxes')}
            className="wii-button w-full py-2 rounded-xl text-xs font-extrabold text-purple-700 mt-4"
          >
            Open Nu-Boxes
          </button>
        </div>

        {/* Next Card Due */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-md">
          <span className="text-xs font-black uppercase text-amber-600">Next Card Due</span>
          {nextDue ? (
            <>
              <p className="text-lg font-black text-slate-800 mt-1">{nextDue.cardName}</p>
              <p className="text-xs font-bold text-slate-500">
                {nextDue.dueDate.toLocaleDateString([], {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
              <p className="text-2xl font-black text-amber-700 mt-1">
                {formatCurrency(nextDue.amount)}
              </p>
            </>
          ) : (
            <p className="text-sm font-bold text-slate-400 mt-2">No upcoming card dues.</p>
          )}
          <button
            onClick={() => onNavigate('duedates')}
            className="wii-button w-full py-2 rounded-xl text-xs font-extrabold text-amber-700 mt-4"
          >
            View Full Timeline
          </button>
        </div>

        {/* Current monthly income */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-md">
          <span className="text-xs font-black uppercase text-emerald-600">
            Current Monthly Income
          </span>
          <p className="text-2xl font-black text-emerald-700 mt-1">
            {formatCurrency(monthlyIncome)}
          </p>
          <p className="text-xs font-bold text-slate-500 mt-1">Month-to-date, Cash Ledger</p>
          <button
            onClick={() => onNavigate('ledger')}
            className="wii-button w-full py-2 rounded-xl text-xs font-extrabold text-emerald-700 mt-4"
          >
            Open Cash Ledger
          </button>
        </div>
      </div>
    </div>
  );
}
