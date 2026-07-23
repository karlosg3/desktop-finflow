import { useState, FormEvent } from 'react';
import { ConsoleTheme } from '../interfaces';
import { SyncStatus } from '../components/WiiDock';

interface SettingsPageProps {
  theme: ConsoleTheme;
  onThemeChange: (theme: ConsoleTheme) => void;
  showValues: boolean;
  onToggleValues: () => void;
  gamertag: string;
  onGamertagChange: (gamertag: string) => void;
  syncStatus: SyncStatus;
  onBack: () => void;
}

export function SettingsPage({
  theme,
  onThemeChange,
  showValues,
  onToggleValues,
  gamertag,
  onGamertagChange,
  syncStatus,
  onBack,
}: SettingsPageProps) {
  const [gamertagDraft, setGamertagDraft] = useState(gamertag);

  const handleSaveGamertag = (e: FormEvent) => {
    e.preventDefault();
    if (!gamertagDraft.trim()) return;
    onGamertagChange(gamertagDraft.trim());
  };

  return (
    <div className="wii-channel p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 mb-6 border-b border-slate-300 gap-4">
        <h2 className="text-2xl font-black uppercase text-slate-700 flex items-center gap-2">
          <i className="fa-solid fa-gear" /> Settings
        </h2>
        <button onClick={onBack} className="wii-button px-4 py-2 rounded-2xl font-bold text-sm">
          <i className="fa-solid fa-house mr-1.5" /> Back to Wii Menu
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-md">
          <span className="text-xs font-black uppercase text-slate-500">Player / Gamertag</span>
          <form onSubmit={handleSaveGamertag} className="flex gap-2 mt-2">
            <input
              type="text"
              value={gamertagDraft}
              onChange={(e) => setGamertagDraft(e.target.value)}
              className="flex-1 p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none focus:border-sky-500"
            />
            <button
              type="submit"
              className="wii-button px-4 rounded-xl font-extrabold text-sm text-sky-600"
            >
              Save
            </button>
          </form>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-md">
          <span className="text-xs font-black uppercase text-slate-500">Privacy</span>
          <button
            onClick={onToggleValues}
            className="wii-button w-full mt-2 px-4 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
          >
            <i className={`fa-solid ${showValues ? 'fa-eye-slash' : 'fa-eye'}`} />
            <span>{showValues ? 'Hide All Values' : 'Show All Values'}</span>
          </button>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-md">
          <span className="text-xs font-black uppercase text-slate-500">Console Theme</span>
          <select
            value={theme}
            onChange={(e) => onThemeChange(e.target.value as ConsoleTheme)}
            className="w-full mt-2 p-3 rounded-xl border border-slate-300 font-bold text-slate-800 outline-none cursor-pointer"
          >
            <option value="wii">Nintendo Wii (fully supported)</option>
            <option value="xbox360">Xbox 360 (unstyled)</option>
            <option value="ps3">PlayStation 3 (unstyled)</option>
            <option value="gamecube">GameCube (unstyled)</option>
            <option value="mobile">Mobile FinTech (unstyled)</option>
          </select>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-md">
          <span className="text-xs font-black uppercase text-slate-500">Data Connection</span>
          <p className="text-sm font-bold text-slate-700 mt-2">
            {syncStatus === 'synced' && 'Connected to the Neon cloud database.'}
            {syncStatus === 'local' && 'No database configured — using local in-memory data. Data resets on reload.'}
            {syncStatus === 'checking' && 'Checking connection…'}
          </p>
          <p className="text-xs font-bold text-slate-400 mt-2">FinFlow Desktop · v1.0.0</p>
        </div>
      </div>
    </div>
  );
}
