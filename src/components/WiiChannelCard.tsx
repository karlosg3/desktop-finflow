interface WiiChannelCardProps {
  title: string;
  subtitle: string;
  icon: string;
  colorClass: string;
  onClick: () => void;
}

export function WiiChannelCard({
  title,
  subtitle,
  icon,
  colorClass,
  onClick,
}: WiiChannelCardProps) {
  return (
    <div
      onClick={onClick}
      className="wii-channel p-6 flex flex-col items-center justify-center text-center cursor-pointer min-h-[160px] transition-all hover:scale-105"
    >
      <i className={`fa-solid ${icon} text-4xl ${colorClass} mb-3`}></i>
      <h3 className="font-extrabold text-lg">{title}</h3>
      <p className="text-xs font-bold text-slate-500 mt-1">{subtitle}</p>
    </div>
  );
}
