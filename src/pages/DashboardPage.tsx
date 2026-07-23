import { Account, Box, Card, Installment, Transaction } from '../interfaces';
import { NetWorthCard } from '../components/NetWorthCard';
import { HealthMeterCard } from '../components/HealthMeterCard';
import { WiiChannelCard } from '../components/WiiChannelCard';

interface DashboardPageProps {
  accounts?: Account[];
  boxes?: Box[];
  cards?: Card[];
  installments?: Installment[];
  transactions?: Transaction[];
  showValues?: boolean;
  onNavigate: (page: string) => void;
}

export function DashboardPage({
  accounts = [],
  boxes = [],
  cards = [],
  installments = [],
  transactions = [],
  showValues = true,
  onNavigate,
}: DashboardPageProps) {
  const safeAccounts = Array.isArray(accounts) ? accounts : [];
  const safeBoxes = Array.isArray(boxes) ? boxes : [];
  const safeCards = Array.isArray(cards) ? cards : [];
  const safeInstallments = Array.isArray(installments) ? installments : [];
  const safeTransactions = Array.isArray(transactions) ? transactions : [];

  const totalLiquid = safeAccounts.reduce((acc, a) => acc + (a?.balance || 0), 0);
  const totalBoxes = safeBoxes.reduce((acc, b) => acc + (b?.currentAmount || 0), 0);
  const totalLiabilities = safeInstallments.reduce(
    (acc, i) => acc + (i?.remainingInstallments || 0) * (i?.monthlyAmount || 0),
    0
  );
  const netWorth = totalLiquid + totalBoxes - totalLiabilities;

  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthlyIncome = safeTransactions
    .filter((t) => t?.type === 'income' && t.date?.startsWith(currentMonth))
    .reduce((acc, t) => acc + (t.amount || 0), 0);
  const monthlyExpenses = safeTransactions
    .filter((t) => t?.type === 'expense' && t.date?.startsWith(currentMonth))
    .reduce((acc, t) => acc + (t.amount || 0), 0);
  const cardMonthlyBills = safeInstallments.reduce(
    (acc, i) => acc + (i?.remainingInstallments > 0 ? i.monthlyAmount || 0 : 0),
    0
  );

  return (
    <main>
      <NetWorthCard
        netWorth={netWorth}
        totalLiquid={totalLiquid}
        totalBoxes={totalBoxes}
        totalLiabilities={totalLiabilities}
        showValues={showValues}
      />

      <HealthMeterCard
        monthlyIncome={monthlyIncome}
        monthlyExpenses={monthlyExpenses}
        cardMonthlyBills={cardMonthlyBills}
        showValues={showValues}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <WiiChannelCard
          title="Bank Accounts"
          subtitle={`${safeAccounts.length} Accounts Registered`}
          icon="fa-wallet"
          colorClass="text-sky-500"
          onClick={() => onNavigate('accounts')}
        />
        <WiiChannelCard
          title="Nu-Boxes ('Caixinhas')"
          subtitle={`${safeBoxes.length} Savings Containers`}
          icon="fa-box-archive"
          colorClass="text-purple-500"
          onClick={() => onNavigate('boxes')}
        />
        <WiiChannelCard
          title="Cards & Simulator"
          subtitle={`${safeCards.length} Cards | 12-Mo Forecast`}
          icon="fa-credit-card"
          colorClass="text-emerald-500"
          onClick={() => onNavigate('cards')}
        />
        <WiiChannelCard
          title="Installment Manager"
          subtitle={`${safeInstallments.length} Active Plans`}
          icon="fa-calendar-check"
          colorClass="text-amber-500"
          onClick={() => onNavigate('installments')}
        />
        <WiiChannelCard
          title="Cash Ledger"
          subtitle={`${safeTransactions.length} Transactions Logged`}
          icon="fa-receipt"
          colorClass="text-indigo-500"
          onClick={() => onNavigate('transactions')}
        />
      </div>
    </main>
  );
}
