import { useEffect, useState } from 'react';

const pad = (n: number) => String(n).padStart(2, '0');

export function DigitalClock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const time = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

  return (
    <div className="flex flex-col items-center" title={now.toLocaleString()}>
      {/* The ghost span renders every segment lit at low opacity, like a real LCD backplane */}
      <span className="wii-digital-clock text-lg font-bold">
        <span aria-hidden className="wii-digital-ghost">
          88:88:88
        </span>
        {time}
      </span>
      <span className="wii-digital-clock text-[11px] mt-1">
        <span aria-hidden className="wii-digital-ghost">
          8888-88-88
        </span>
        {date}
      </span>
    </div>
  );
}
