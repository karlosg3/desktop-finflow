import { WiiChannelCard } from '../components/WiiChannelCard';

interface WiiMenuPageProps {
  onNavigate: (page: string) => void;
}

const LAUNCHERS = [
  { key: 'overview', title: 'Financial Overview', icon: 'fa-chart-line', colorClass: 'text-sky-500' },
  { key: 'health', title: 'Health Gauge', icon: 'fa-heart-pulse', colorClass: 'text-rose-500' },
  { key: 'boxes', title: 'Nu-Boxes', icon: 'fa-box-archive', colorClass: 'text-purple-500' },
  { key: 'transactions', title: 'Cash Ledger', icon: 'fa-receipt', colorClass: 'text-indigo-500' },
  { key: 'cards', title: 'Card Simulator', icon: 'fa-calculator', colorClass: 'text-emerald-500' },
  { key: 'duedates', title: 'Next Card Due', icon: 'fa-calendar-days', colorClass: 'text-amber-500' },
] as const;

const LOCKED_SLOT_COUNT = 6;

export function WiiMenuPage({ onNavigate }: WiiMenuPageProps) {
  return (
    <main>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
        {LAUNCHERS.map((ch) => (
          <WiiChannelCard
            key={ch.key}
            title={ch.title}
            icon={ch.icon}
            colorClass={ch.colorClass}
            onClick={() => onNavigate(ch.key)}
          />
        ))}
        {Array.from({ length: LOCKED_SLOT_COUNT }).map((_, i) => (
          <WiiChannelCard
            key={`locked-${i}`}
            title=""
            icon=""
            colorClass=""
            onClick={() => {}}
            locked
          />
        ))}
      </div>
    </main>
  );
}
