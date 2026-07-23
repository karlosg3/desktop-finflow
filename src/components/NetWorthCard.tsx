interface NetWorthCardProps {
  netWorth?: number;
  totalLiquid?: number;
  totalBoxes?: number;
  totalLiabilities?: number;
  showValues?: boolean;
}

export function NetWorthCard({
  netWorth = 0,
  totalLiquid = 0,
  totalBoxes = 0,
  totalLiabilities = 0,
  showValues = true,
}: NetWorthCardProps) {
  const formatCurrency = (val?: number) => {
    if (!showValues) return '$••••••';
    const safeVal = typeof val === 'number' && !isNaN(val) ? val : 0;
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(safeVal);
  };

  return (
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
          <p className="text-lg font-black text-rose-600">{formatCurrency(totalLiabilities)}</p>
        </div>
      </div>
    </div>
  );
}
