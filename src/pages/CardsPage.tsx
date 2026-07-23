import { useState, FormEvent } from 'react';
import { Card, Installment, CreateCardDTO, CreateInstallmentDTO, CardType } from '../interfaces';
import { createCard, deleteCard, createInstallment } from '../api';
import { InstallmentChart } from '../components/InstallmentChart';

interface CardsPageProps {
  cards: Card[];
  installments: Installment[];
  showValues: boolean;
  onBack: () => void;
  onRefresh: () => void;
}

export function CardsPage({ cards, installments, showValues, onBack, onRefresh }: CardsPageProps) {
  const [isCardModalOpen, setIsCardModalOpen] = useState(false);
  const [isSimModalOpen, setIsSimModalOpen] = useState(false);

  // New Card state
  const [cardName, setCardName] = useState('');
  const [cardType, setCardType] = useState<CardType>('credit');
  const [debitBalance, setDebitBalance] = useState('');
  const [creditLimit, setCreditLimit] = useState('');
  const [userLimit, setUserLimit] = useState('');
  const [closingDay, setClosingDay] = useState('5');
  const [dueDay, setDueDay] = useState('12');

  // Purchase Simulator state
  const [purchaseDesc, setPurchaseDesc] = useState('');
  const [purchaseTotal, setPurchaseTotal] = useState('');
  const [installmentCount, setInstallmentCount] = useState('10');
  const [selectedCardId, setSelectedCardId] = useState(cards[0]?.id || '');
  const [simCategory, setSimCategory] = useState('Electronics');

  const formatCurrency = (val?: number) => {
    if (!showValues) return '$••••••';
    const safeVal = typeof val === 'number' && !isNaN(val) ? val : 0;
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(safeVal);
  };

  const creditCards = cards.filter((c) => (c.cardType || 'credit') === 'credit');

  const baselineMonthly = Array.from({ length: 12 }, (_, monthIdx) =>
    installments.reduce((sum, inst) => {
      return monthIdx < inst.remainingInstallments ? sum + inst.monthlyAmount : sum;
    }, 0)
  );

  const simMonthlyVal =
    parseFloat(purchaseTotal) && parseInt(installmentCount)
      ? parseFloat(purchaseTotal) / parseInt(installmentCount)
      : 0;

  const simulatedMonthly = simMonthlyVal
    ? baselineMonthly.map((base, idx) =>
        idx < parseInt(installmentCount) ? base + simMonthlyVal : base
      )
    : undefined;

  const handleCreateCard = async (e: FormEvent) => {
    e.preventDefault();
    if (!cardName) return;

    const isDebit = cardType === 'debit';

    const dto: CreateCardDTO = {
      name: cardName,
      cardType,
      balance: isDebit ? parseFloat(debitBalance) || 0 : 0,
      limit: !isDebit ? parseFloat(creditLimit) || 1000 : 0,
      userLimit: !isDebit && userLimit ? parseFloat(userLimit) : undefined,
      closingDay: parseInt(closingDay) || 5,
      dueDay: parseInt(dueDay) || 12,
      color: isDebit ? 'from-blue-600 to-cyan-700' : 'from-purple-700 to-indigo-800',
    };

    await createCard(dto);
    setCardName('');
    setDebitBalance('');
    setCreditLimit('');
    setUserLimit('');
    setIsCardModalOpen(false);
    onRefresh();
  };

  const handleCommitPurchase = async (e: FormEvent) => {
    e.preventDefault();
    if (!purchaseDesc || !purchaseTotal) return;

    const total = parseFloat(purchaseTotal);
    const count = parseInt(installmentCount) || 1;
    const monthly = total / count;

    const dto: CreateInstallmentDTO = {
      description: purchaseDesc,
      cardId: selectedCardId || creditCards[0]?.id || '',
      totalAmount: total,
      totalInstallments: count,
      remainingInstallments: count,
      monthlyAmount: monthly,
      category: simCategory,
    };

    await createInstallment(dto);
    setPurchaseDesc('');
    setPurchaseTotal('');
    setIsSimModalOpen(false);
    onRefresh();
  };

  const handleDeleteCard = async (id: string) => {
    if (confirm('Delete this card? All associated plans will be updated.')) {
      await deleteCard(id);
      onRefresh();
    }
  };

  return (
    <div className="wii-channel p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 mb-6 border-b border-slate-300 gap-4">
        <h2 className="text-2xl font-black uppercase text-emerald-600 flex items-center gap-2">
          <i className="fa-solid fa-credit-card"></i> Cards ({cards.length}) & Purchase Simulator
        </h2>
        <div className="flex gap-3">
          <button
            onClick={() => setIsSimModalOpen(true)}
            className="wii-button px-4 py-2 rounded-2xl font-bold text-sm text-rose-600"
          >
            <i className="fa-solid fa-calculator mr-1.5"></i> Purchase Simulator
          </button>
          <button
            onClick={() => setIsCardModalOpen(true)}
            className="wii-button px-4 py-2 rounded-2xl font-bold text-sm text-emerald-600"
          >
            <i className="fa-solid fa-plus mr-1.5"></i> Add Card
          </button>
          <button onClick={onBack} className="wii-button px-4 py-2 rounded-2xl font-bold text-sm">
            <i className="fa-solid fa-chevron-left mr-1.5"></i> Back to Wii Menu
          </button>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {cards.map((c) => {
          const isDebit = c.cardType === 'debit';

          // Calculate used credit balance for this credit card
          const usedBalance = installments
            .filter((i) => i.cardId === c.id)
            .reduce((sum, i) => sum + i.remainingInstallments * i.monthlyAmount, 0);

          const realLimit = c.limit || 0;
          const userEstablishedLimit = c.userLimit !== undefined ? c.userLimit : realLimit;

          const availableReal = realLimit - usedBalance;
          const availableUser = userEstablishedLimit - usedBalance;

          return (
            <div
              key={c.id}
              className={`p-6 rounded-3xl text-white bg-gradient-to-r ${
                c.color || (isDebit ? 'from-blue-600 to-cyan-700' : 'from-purple-700 to-indigo-800')
              } shadow-xl relative group border-2 border-white/20`}
            >
              <button
                onClick={() => handleDeleteCard(c.id)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/20 hover:bg-rose-600 flex items-center justify-center text-white text-xs transition"
                title="Delete Card"
              >
                <i className="fa-solid fa-trash"></i>
              </button>

              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-black uppercase px-3 py-1 rounded-full ${
                      isDebit ? 'bg-cyan-400 text-slate-900' : 'bg-purple-300 text-purple-950'
                    }`}
                  >
                    {isDebit ? 'Debit Card' : 'Credit Card'}
                  </span>
                </div>
                <i
                  className={`fa-solid ${isDebit ? 'fa-building-columns' : 'fa-credit-card'} text-2xl opacity-80 mr-8`}
                ></i>
              </div>

              <h3 className="font-black text-2xl tracking-tight">{c.name}</h3>

              {isDebit ? (
                // Debit Card Layout
                <div className="mt-4 bg-black/20 p-4 rounded-2xl border border-white/10">
                  <span className="text-xs uppercase font-extrabold text-cyan-200">
                    Current Debit Balance
                  </span>
                  <p className="text-3xl font-black mt-1 text-white">{formatCurrency(c.balance)}</p>
                </div>
              ) : (
                // Credit Card Layout
                <div className="mt-4 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-black/25 p-3 rounded-2xl border border-white/10">
                      <span className="text-[11px] uppercase font-black text-indigo-200 block">
                        Used Balance
                      </span>
                      <p className="text-lg font-black text-rose-300">
                        {formatCurrency(usedBalance)}
                      </p>
                    </div>

                    <div className="bg-black/25 p-3 rounded-2xl border border-white/10">
                      <span className="text-[11px] uppercase font-black text-indigo-200 block">
                        Real Bank Limit
                      </span>
                      <p className="text-lg font-black text-emerald-300">
                        {formatCurrency(realLimit)}
                      </p>
                    </div>
                  </div>

                  <div className="bg-black/30 p-3 rounded-2xl border border-white/15 flex justify-between items-center">
                    <div>
                      <span className="text-xs font-extrabold text-slate-200 block">
                        User Established Limit
                      </span>
                      <span className="text-xs font-bold text-amber-300">
                        {formatCurrency(userEstablishedLimit)} (Available:{' '}
                        {formatCurrency(availableUser)})
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-extrabold text-emerald-300 block">
                        Real Available
                      </span>
                      <span className="text-sm font-black text-white">
                        {formatCurrency(availableReal)}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-xs font-bold bg-black/20 px-3 py-2 rounded-xl">
                    <span>Statement Closes: Day {c.closingDay}</span>
                    <span>Payment Due: Day {c.dueDay}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Interactive 12-Month Projection Chart */}
      <InstallmentChart baselineMonthly={baselineMonthly} simulatedMonthly={simulatedMonthly} />

      {/* Add Card Modal */}
      {isCardModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border-4 border-emerald-300 shadow-2xl">
            <h3 className="text-xl font-black text-slate-800 mb-4">Add Card</h3>
            <form onSubmit={handleCreateCard} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Card Type</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setCardType('credit')}
                    className={`py-2.5 rounded-xl font-extrabold text-xs transition border ${
                      cardType === 'credit'
                        ? 'bg-purple-600 text-white border-purple-700'
                        : 'bg-slate-100 text-slate-700 border-slate-300'
                    }`}
                  >
                    Credit Card
                  </button>
                  <button
                    type="button"
                    onClick={() => setCardType('debit')}
                    className={`py-2.5 rounded-xl font-extrabold text-xs transition border ${
                      cardType === 'debit'
                        ? 'bg-cyan-600 text-white border-cyan-700'
                        : 'bg-slate-100 text-slate-700 border-slate-300'
                    }`}
                  >
                    Debit Card
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Card Name</label>
                <input
                  type="text"
                  required
                  placeholder={cardType === 'debit' ? 'e.g. NuBank Debit' : 'e.g. Amex Platinum'}
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none focus:border-emerald-500"
                />
              </div>

              {cardType === 'debit' ? (
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    Debit Balance ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="1500.00"
                    value={debitBalance}
                    onChange={(e) => setDebitBalance(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none focus:border-cyan-500"
                  />
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">
                        Real Bank Limit ($)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        placeholder="8000.00"
                        value={creditLimit}
                        onChange={(e) => setCreditLimit(e.target.value)}
                        className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">
                        User Inner Limit ($)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="Optional cap"
                        value={userLimit}
                        onChange={(e) => setUserLimit(e.target.value)}
                        className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">
                        Closing Day
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="31"
                        value={closingDay}
                        onChange={(e) => setClosingDay(e.target.value)}
                        className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">Due Day</label>
                      <input
                        type="number"
                        min="1"
                        max="31"
                        value={dueDay}
                        onChange={(e) => setDueDay(e.target.value)}
                        className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="wii-button flex-1 py-3 rounded-xl font-extrabold text-sm text-emerald-600"
                >
                  Save Card
                </button>
                <button
                  type="button"
                  onClick={() => setIsCardModalOpen(false)}
                  className="wii-button px-5 py-3 rounded-xl font-extrabold text-sm text-slate-600"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Purchase Simulator Modal */}
      {isSimModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border-4 border-rose-400 shadow-2xl">
            <h3 className="text-xl font-black text-slate-800 mb-4 flex items-center gap-2">
              <i className="fa-solid fa-calculator text-rose-500"></i> Purchase Impact Simulator
            </h3>
            <form onSubmit={handleCommitPurchase} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Purchase Item</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MacBook Pro M3"
                  value={purchaseDesc}
                  onChange={(e) => setPurchaseDesc(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none focus:border-rose-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    Total Cost ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="1800.00"
                    value={purchaseTotal}
                    onChange={(e) => setPurchaseTotal(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none focus:border-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    Installments (Months)
                  </label>
                  <select
                    value={installmentCount}
                    onChange={(e) => setInstallmentCount(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none"
                  >
                    {[1, 2, 3, 4, 6, 10, 12, 18, 24].map((num) => (
                      <option key={num} value={num}>
                        {num}x payments
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    Select Credit Card
                  </label>
                  <select
                    value={selectedCardId}
                    onChange={(e) => setSelectedCardId(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none"
                  >
                    {creditCards.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} (Limit ${c.limit})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Category</label>
                  <select
                    value={simCategory}
                    onChange={(e) => setSimCategory(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Home">Home</option>
                    <option value="Travel">Travel</option>
                    <option value="General">General</option>
                  </select>
                </div>
              </div>

              {simMonthlyVal > 0 && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-center">
                  <p className="text-xs text-rose-600 font-bold">Calculated Monthly Impact</p>
                  <p className="text-xl font-black text-rose-700">
                    +${simMonthlyVal.toFixed(2)} / month
                  </p>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="wii-button flex-1 py-3 rounded-xl font-extrabold text-sm text-rose-600"
                >
                  Commit Purchase Plan
                </button>
                <button
                  type="button"
                  onClick={() => setIsSimModalOpen(false)}
                  className="wii-button px-5 py-3 rounded-xl font-extrabold text-sm text-slate-600"
                >
                  Close
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
