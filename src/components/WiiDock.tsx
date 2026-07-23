import { useState, useEffect } from 'react';

interface WiiDockProps {
  onMenuClick: () => void;
  statusMessage?: string;
}

export function WiiDock({ onMenuClick, statusMessage }: WiiDockProps) {
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <footer className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-slate-300 px-6 py-3 flex justify-between items-center shadow-2xl z-50">
      <button
        onClick={onMenuClick}
        className="wii-button px-5 py-2 rounded-2xl font-black text-sm text-slate-700 hover:scale-105 transition"
      >
        <i className="fa-solid fa-house mr-2"></i>
        Wii Menu
      </button>

      <div className="font-black text-lg text-sky-600 font-mono tracking-wider">
        {currentTime || '15:54:00'}
      </div>

      <div className="text-xs font-extrabold text-slate-500 uppercase flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
        <span>{statusMessage || 'FinFlow Deno Desktop'}</span>
      </div>
    </footer>
  );
}
