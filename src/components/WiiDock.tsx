import { DigitalClock } from './DigitalClock';

export type SyncStatus = 'synced' | 'local' | 'checking';

interface WiiDockProps {
  onMenuClick: () => void;
  onSettingsClick: () => void;
  syncStatus: SyncStatus;
}

const STATUS_LABEL: Record<SyncStatus, string> = {
  synced: 'Synced to cloud',
  local: 'Local data only',
  checking: 'Checking connection…',
};

const STATUS_DOT: Record<SyncStatus, string> = {
  synced: 'bg-emerald-500 animate-pulse',
  local: 'bg-amber-500',
  checking: 'bg-slate-400 animate-pulse',
};

export function WiiDock({ onMenuClick, onSettingsClick, syncStatus }: WiiDockProps) {
  return (
    <footer className="wii-dock fixed bottom-0 left-0 right-0 px-6 sm:px-10 pb-4 flex justify-between items-end gap-4">
      <button
        onClick={onMenuClick}
        aria-label="Wii Menu"
        title="Wii Menu"
        className="wii-dock-button flex items-center justify-center text-2xl text-slate-700 shrink-0"
      >
        <i className="fa-solid fa-house" />
      </button>

      <div className="flex flex-col items-center pb-1">
        <DigitalClock />
        <div className="flex items-center gap-1.5 mt-1.5">
          <span className={`w-1.5 h-1.5 rounded-full inline-block ${STATUS_DOT[syncStatus]}`} />
          <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wide">
            {STATUS_LABEL[syncStatus]}
          </span>
        </div>
      </div>

      <button
        onClick={onSettingsClick}
        aria-label="Settings"
        title="Settings"
        className="wii-dock-button flex items-center justify-center text-2xl text-slate-700 shrink-0"
      >
        <i className="fa-solid fa-gear" />
      </button>
    </footer>
  );
}
