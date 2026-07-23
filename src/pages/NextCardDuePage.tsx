import { Card, Installment } from '../interfaces';
import { buildNextCardDueTimeline } from '../lib/cardDue';

interface NextCardDuePageProps {
  cards: Card[];
  installments: Installment[];
  showValues: boolean;
  onBack: () => void;
  onNavigate: (page: string) => void;
}

export function NextCardDuePage({
  cards,
  installments,
  showValues,
  onBack,
  onNavigate,
}: NextCardDuePageProps) {
  const formatCurrency = (val: number) => {
    if (!showValues) return '$••••••';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  const timeline = buildNextCardDueTimeline(cards, installments, 12);

  return (
    <div className="wii-channel p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 mb-6 border-b border-slate-300 gap-4">
        <h2 className="text-2xl font-black uppercase text-amber-600 flex items-center gap-2">
          <i className="fa-solid fa-calendar-days" /> Next Card Due (12-Month Timeline)
        </h2>
        <div className="flex gap-3">
          <button
            onClick={() => onNavigate('installments')}
            className="wii-button px-4 py-2 rounded-2xl font-bold text-sm text-amber-700"
          >
            <i className="fa-solid fa-list-check mr-1.5" /> Manage Active Plans
          </button>
          <button onClick={onBack} className="wii-button px-4 py-2 rounded-2xl font-bold text-sm">
            <i className="fa-solid fa-house mr-1.5" /> Back to Wii Menu
          </button>
        </div>
      </div>

      {timeline.length === 0 && (
        <p className="text-center text-slate-400 font-bold py-8">
          No upcoming card dues — no active installment plans on any credit card.
        </p>
      )}

      <div className="space-y-3">
        {timeline.map((occ, idx) => (
          <div
            key={`${occ.cardId}-${occ.dueDate.toISOString()}-${idx}`}
            className="p-4 rounded-2xl bg-white border border-slate-200 shadow-md flex justify-between items-center gap-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center">
                <i className="fa-solid fa-credit-card" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-800">{occ.cardName}</h3>
                <p className="text-xs font-bold text-slate-500">
                  {occ.dueDate.toLocaleDateString([], {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}{' '}
                  · {occ.installments.length} plan{occ.installments.length === 1 ? '' : 's'} due
                </p>
              </div>
            </div>
            <p className="text-lg font-black text-amber-700">{formatCurrency(occ.amount)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
