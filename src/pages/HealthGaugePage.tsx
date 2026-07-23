import { Installment, Transaction } from '../interfaces';
import { HealthMeterCard } from '../components/HealthMeterCard';

interface HealthGaugePageProps {
  transactions: Transaction[];
  installments: Installment[];
  showValues: boolean;
  onBack: () => void;
}

export function HealthGaugePage({
  transactions,
  installments,
  showValues,
  onBack,
}: HealthGaugePageProps) {
  const formatCurrency = (val: number) => {
    if (!showValues) return '$••••••';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthlyIncome = transactions
    .filter((t) => t?.type === 'income' && t.date?.startsWith(currentMonth))
    .reduce((acc, t) => acc + (t.amount || 0), 0);
  const monthlyExpenses = transactions
    .filter((t) => t?.type === 'expense' && t.date?.startsWith(currentMonth))
    .reduce((acc, t) => acc + (t.amount || 0), 0);
  const cardMonthlyBills = installments.reduce(
    (acc, i) => acc + (i?.remainingInstallments > 0 ? i.monthlyAmount || 0 : 0),
    0
  );

  return (
    <div className="wii-channel p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 mb-6 border-b border-slate-300 gap-4">
        <h2 className="text-2xl font-black uppercase text-rose-600 flex items-center gap-2">
          <i className="fa-solid fa-heart-pulse" /> Health Gauge
        </h2>
        <button onClick={onBack} className="wii-button px-4 py-2 rounded-2xl font-bold text-sm">
          <i className="fa-solid fa-house mr-1.5" /> Back to Wii Menu
        </button>
      </div>

      <HealthMeterCard
        monthlyIncome={monthlyIncome}
        monthlyExpenses={monthlyExpenses}
        cardMonthlyBills={cardMonthlyBills}
        showValues={showValues}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-6">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-md">
          <span className="text-xs font-black uppercase text-emerald-600">
            Income (Month-to-date)
          </span>
          <p className="text-2xl font-black text-emerald-700 mt-1">
            {formatCurrency(monthlyIncome)}
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-md">
          <span className="text-xs font-black uppercase text-rose-600">
            Direct Expenses (Month-to-date)
          </span>
          <p className="text-2xl font-black text-rose-700 mt-1">
            {formatCurrency(monthlyExpenses)}
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-md">
          <span className="text-xs font-black uppercase text-amber-600">
            Active Card Monthly Bills
          </span>
          <p className="text-2xl font-black text-amber-700 mt-1">
            {formatCurrency(cardMonthlyBills)}
          </p>
        </div>
      </div>

      <p className="text-xs font-bold text-slate-400 mt-6 text-center">
        Burn rate = (direct expenses + active card bills) ÷ income, measured for the current
        calendar month to date.
      </p>
    </div>
  );
}
