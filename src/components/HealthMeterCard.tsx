interface HealthMeterCardProps {
  monthlyIncome: number;
  monthlyExpenses: number;
  cardMonthlyBills: number;
  showValues?: boolean;
}

export function HealthMeterCard({
  monthlyIncome,
  monthlyExpenses,
  cardMonthlyBills,
  showValues = true,
}: HealthMeterCardProps) {
  const totalOutflow = monthlyExpenses + cardMonthlyBills;
  const burnRate = monthlyIncome > 0 ? totalOutflow / monthlyIncome : totalOutflow > 0 ? Infinity : 0;
  const burnRatePct = Number.isFinite(burnRate) ? Math.round(burnRate * 100) : 999;

  const level: 'green' | 'amber' | 'red' =
    burnRate > 1 ? 'red' : burnRate >= 0.8 ? 'amber' : 'green';

  const levelStyles = {
    green: { bar: 'bg-emerald-500', text: 'text-emerald-600', label: 'Healthy' },
    amber: { bar: 'bg-amber-500', text: 'text-amber-600', label: 'High Commitment' },
    red: { bar: 'bg-rose-500', text: 'text-rose-600', label: 'Deficit Alert' },
  }[level];

  const formatCurrency = (val: number) => {
    if (!showValues) return '$••••••';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  return (
    <div className="wii-channel p-6 mb-8">
      <div className="flex justify-between items-center mb-3">
        <span className="text-xs uppercase tracking-widest font-black text-slate-500">
          Financial Health / Burn Rate (This Month)
        </span>
        <span className={`text-xs font-black uppercase ${levelStyles.text}`}>
          {levelStyles.label}
        </span>
      </div>

      <div className="w-full bg-slate-200 rounded-full h-4 overflow-hidden mb-3">
        <div
          className={`h-4 rounded-full transition-all ${levelStyles.bar}`}
          style={{ width: `${Math.min(100, burnRatePct)}%` }}
        ></div>
      </div>

      <div className="flex justify-between items-center text-sm">
        <span className={`font-black ${levelStyles.text}`}>
          {Number.isFinite(burnRate) ? `${burnRatePct}% of income spent` : 'No income logged'}
        </span>
        <span className="text-xs font-bold text-slate-500">
          {formatCurrency(totalOutflow)} outflow / {formatCurrency(monthlyIncome)} income
        </span>
      </div>
    </div>
  );
}
