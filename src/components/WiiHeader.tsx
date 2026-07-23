import { ConsoleTheme } from '../interfaces';

interface WiiHeaderProps {
  theme: ConsoleTheme;
  onThemeChange: (theme: ConsoleTheme) => void;
  showValues: boolean;
  onToggleValues: () => void;
  gamertag: string;
}

export function WiiHeader({
  theme,
  onThemeChange,
  showValues,
  onToggleValues,
  gamertag,
}: WiiHeaderProps) {
  return (
    <header className="flex flex-col sm:flex-row justify-between items-center pb-6 mb-6 border-b border-slate-300/40 gap-4">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-sky-500 text-white flex items-center justify-center text-2xl shadow-lg border-2 border-sky-300">
          <i className="fa-solid fa-gamepad"></i>
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">FinFlow Desktop</h1>
          <p className="text-xs font-bold text-sky-600 uppercase tracking-widest">
            Player: <span className="text-slate-800">{gamertag}</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={onToggleValues}
          className="wii-button px-4 py-2 rounded-2xl font-bold text-sm flex items-center gap-2"
        >
          <i className={`fa-solid ${showValues ? 'fa-eye-slash' : 'fa-eye'}`}></i>
          <span>{showValues ? 'Hide Values' : 'Show Values'}</span>
        </button>

        <select
          value={theme}
          onChange={(e) => onThemeChange(e.target.value as ConsoleTheme)}
          className="wii-button px-4 py-2 rounded-2xl font-bold text-sm cursor-pointer outline-none"
        >
          <option value="wii">Nintendo Wii Theme</option>
          <option value="xbox360">Xbox 360 Theme</option>
          <option value="ps3">PlayStation 3 Theme</option>
          <option value="gamecube">GameCube Theme</option>
          <option value="mobile">Mobile FinTech Theme</option>
        </select>
      </div>
    </header>
  );
}
