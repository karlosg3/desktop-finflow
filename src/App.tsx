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
import { WiiDock, SyncStatus } from './components/WiiDock';
import { WiiMenuPage } from './pages/WiiMenuPage';
import { FinancialOverviewPage } from './pages/FinancialOverviewPage';
import { HealthGaugePage } from './pages/HealthGaugePage';
import { NextCardDuePage } from './pages/NextCardDuePage';
import { SettingsPage } from './pages/SettingsPage';
import { AccountsPage } from './pages/AccountsPage';
import { BoxesPage } from './pages/BoxesPage';
import { CardsPage } from './pages/CardsPage';
import { InstallmentsPage } from './pages/InstallmentsPage';
import { TransactionsPage } from './pages/TransactionsPage';

export default function App() {
  const [currentPage, setCurrentPage] = useState<string>('menu');
  const [theme, setTheme] = useState<ConsoleTheme>('wii');
  const [showValues, setShowValues] = useState<boolean>(true);
  const [gamertag, setGamertag] = useState<string>('K4');
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('checking');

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
        await runAutoMigrations();
        setSyncStatus(isOnlineDatabaseAvailable() ? 'synced' : 'local');

        const settings = await fetchSettings();
        setTheme(settings?.activeTheme || 'wii');
        setShowValues(settings?.showValues ?? true);
        setGamertag(settings?.gamertag || 'K4');

        await refreshData();
      } catch (fatalError) {
        console.error('[App Startup Error]:', fatalError);
        setSyncStatus('local');
      }
    }

    initApp();
  }, [refreshData]);

  // Update theme class on body element
  useEffect(() => {
    document.body.className = `min-h-screen relative theme-${theme || 'wii'} wii-scanlines`;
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

  const handleGamertagChange = (newGamertag: string) => {
    setGamertag(newGamertag);
    updateSettings({ gamertag: newGamertag });
  };

  const goHome = () => setCurrentPage('menu');

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 pb-32">
      <div className="wii-body-shell">
        {currentPage === 'menu' && <WiiMenuPage onNavigate={setCurrentPage} />}

        {currentPage === 'overview' && (
          <FinancialOverviewPage
            accounts={accounts}
            boxes={boxes}
            cards={cards}
            installments={installments}
            transactions={transactions}
            showValues={showValues}
            onBack={goHome}
            onNavigate={setCurrentPage}
          />
        )}

        {currentPage === 'health' && (
          <HealthGaugePage
            transactions={transactions}
            installments={installments}
            showValues={showValues}
            onBack={goHome}
          />
        )}

        {currentPage === 'duedates' && (
          <NextCardDuePage
            cards={cards}
            installments={installments}
            showValues={showValues}
            onBack={goHome}
            onNavigate={setCurrentPage}
          />
        )}

        {currentPage === 'settings' && (
          <SettingsPage
            theme={theme}
            onThemeChange={handleThemeChange}
            showValues={showValues}
            onToggleValues={handleToggleValues}
            gamertag={gamertag}
            onGamertagChange={handleGamertagChange}
            syncStatus={syncStatus}
            onBack={goHome}
          />
        )}

        {currentPage === 'accounts' && (
          <AccountsPage
            accounts={accounts}
            showValues={showValues}
            onBack={goHome}
            onRefresh={refreshData}
          />
        )}

        {currentPage === 'boxes' && (
          <BoxesPage
            boxes={boxes}
            showValues={showValues}
            onBack={goHome}
            onRefresh={refreshData}
          />
        )}

        {currentPage === 'cards' && (
          <CardsPage
            cards={cards}
            installments={installments}
            showValues={showValues}
            onBack={goHome}
            onRefresh={refreshData}
          />
        )}

        {currentPage === 'installments' && (
          <InstallmentsPage
            installments={installments}
            showValues={showValues}
            onBack={goHome}
            onRefresh={refreshData}
          />
        )}

        {currentPage === 'transactions' && (
          <TransactionsPage
            transactions={transactions}
            accounts={accounts}
            cards={cards}
            installments={installments}
            showValues={showValues}
            onBack={goHome}
            onRefresh={refreshData}
          />
        )}
      </div>

      <WiiDock onMenuClick={goHome} onSettingsClick={() => setCurrentPage('settings')} syncStatus={syncStatus} />
    </div>
  );
}
