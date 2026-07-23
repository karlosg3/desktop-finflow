interface WiiChannelCardProps {
  title: string;
  icon: string;
  colorClass: string;
  onClick: () => void;
  locked?: boolean;
}

export function WiiChannelCard({ title, icon, colorClass, onClick, locked }: WiiChannelCardProps) {
  if (locked) {
    return (
      <div
        className="wii-channel wii-channel-locked flex flex-col items-center justify-center text-center min-h-[160px] cursor-default select-none overflow-hidden relative"
        aria-hidden="true"
      >
        <div className="wii-crt-static absolute inset-0" />
        <div className="wii-crt-scanlines absolute inset-0" />
        <span className="wii-crt-logo relative font-black text-2xl tracking-tight text-white">
          Wii
        </span>
        <span className="relative text-[10px] font-bold text-white/70 uppercase tracking-widest mt-1">
          No Channel
        </span>
      </div>
    );
  }

  return (
    <button
      onClick={onClick}
      className="wii-channel p-6 flex flex-col items-center justify-center text-center cursor-pointer min-h-[160px] transition-all hover:scale-105"
    >
      <i className={`fa-solid ${icon} text-4xl ${colorClass} mb-3`} />
      <h3 className="font-extrabold text-lg leading-tight">{title}</h3>
    </button>
  );
}
