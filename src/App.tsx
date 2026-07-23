import { useState, useEffect, useCallback } from 'react';
import { Account, Box, Card, Installment, Transaction, ConsoleTheme } from './interfaces';
import {
  fetchAccounts,
  fetchBoxes,
  fetchCards,
  fetchInstallments,
  fetchTransactions,
  fetchSettings,
  updateSettings,
  runAutoMigrations,
} from './api';
import { isOnlineDatabaseAvailable } from './db';
import { WiiHeader } from './components/WiiHeader';
import { WiiDock } from './components/WiiDock';
import { DashboardPage } from './pages/DashboardPage';
import { AccountsPage } from './pages/AccountsPage';
import { BoxesPage } from './pages/BoxesPage';
import { CardsPage } from './pages/CardsPage';
import { InstallmentsPage } from './pages/InstallmentsPage';
import { TransactionsPage } from './pages/TransactionsPage';

export default function App() {
  const [currentPage, setCurrentPage] = useState<string>('dashboard');
  const [theme, setTheme] = useState<ConsoleTheme>('wii');
  const [showValues, setShowValues] = useState<boolean>(true);
  const [gamertag, setGamertag] = useState<string>('K4');
  const [migrationStatus, setMigrationStatus] = useState<string>('Initializing system...');

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [installments, setInstallments] = useState<Installment[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Function to refresh live DB data
  const refreshData = useCallback(async () => {
    try {
      const [accs, bxs, crds, insts, txs] = await Promise.all([
        fetchAccounts(),
        fetchBoxes(),
        fetchCards(),
        fetchInstallments(),
        fetchTransactions(),
      ]);

      setAccounts(Array.isArray(accs) ? accs : []);
      setBoxes(Array.isArray(bxs) ? bxs : []);
      setCards(Array.isArray(crds) ? crds : []);
      setInstallments(Array.isArray(insts) ? insts : []);
      setTransactions(Array.isArray(txs) ? txs : []);
    } catch (err) {
      console.warn('[App refreshData warning]:', err);
    }
  }, []);

  // Startup hook: verify DB connectivity and load real database records
  useEffect(() => {
    async function initApp() {
      try {
        const status = await runAutoMigrations();
        const isOnline = isOnlineDatabaseAvailable();
        setMigrationStatus(
          isOnline ? status.message : 'Offline mode active (Local storage fallback)'
        );

        const settings = await fetchSettings();
        setTheme(settings?.activeTheme || 'wii');
        setShowValues(settings?.showValues ?? true);
        setGamertag(settings?.gamertag || 'K4');

        await refreshData();
      } catch (fatalError) {
        console.error('[App Startup Error]:', fatalError);
        setMigrationStatus('Local fallback active');
      }
    }

    initApp();
  }, [refreshData]);

  // Update theme class on body element
  useEffect(() => {
    document.body.className = `min-h-screen relative pb-24 theme-${theme || 'wii'} wii-scanlines`;
  }, [theme]);

  const handleThemeChange = (newTheme: ConsoleTheme) => {
    setTheme(newTheme);
    updateSettings({ activeTheme: newTheme });
  };

  const handleToggleValues = () => {
    const nextVal = !showValues;
    setShowValues(nextVal);
    updateSettings({ showValues: nextVal });
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      <WiiHeader
        theme={theme}
        onThemeChange={handleThemeChange}
        showValues={showValues}
        onToggleValues={handleToggleValues}
        gamertag={gamertag}
      />

      {currentPage === 'dashboard' && (
        <DashboardPage
          accounts={accounts}
          boxes={boxes}
          cards={cards}
          installments={installments}
          transactions={transactions}
          showValues={showValues}
          onNavigate={(page) => setCurrentPage(page)}
        />
      )}

      {currentPage === 'accounts' && (
        <AccountsPage
          accounts={accounts}
          showValues={showValues}
          onBack={() => setCurrentPage('dashboard')}
          onRefresh={refreshData}
        />
      )}

      {currentPage === 'boxes' && (
        <BoxesPage
          boxes={boxes}
          showValues={showValues}
          onBack={() => setCurrentPage('dashboard')}
          onRefresh={refreshData}
        />
      )}

      {currentPage === 'cards' && (
        <CardsPage
          cards={cards}
          installments={installments}
          showValues={showValues}
          onBack={() => setCurrentPage('dashboard')}
          onRefresh={refreshData}
        />
      )}

      {currentPage === 'installments' && (
        <InstallmentsPage
          installments={installments}
          showValues={showValues}
          onBack={() => setCurrentPage('dashboard')}
          onRefresh={refreshData}
        />
      )}

      {currentPage === 'transactions' && (
        <TransactionsPage
          transactions={transactions}
          accounts={accounts}
          showValues={showValues}
          onBack={() => setCurrentPage('dashboard')}
          onRefresh={refreshData}
        />
      )}

      <WiiDock onMenuClick={() => setCurrentPage('dashboard')} statusMessage={migrationStatus} />
    </div>
  );
}
