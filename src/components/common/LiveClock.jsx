import { useEffect, useState } from 'react';
import { Calendar, Clock } from 'lucide-react';
import { formatLiveClock } from '../../utils/dateUtils';

export default function LiveClock({ compact = false, className = '' }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const { dateStr, timeStr } = formatLiveClock(now);

  if (compact) {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 shadow-sm ${className}`}
      >
        <Clock className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
        <span className="tabular-nums font-semibold">{timeStr}</span>
        <span className="hidden xl:inline text-slate-400">|</span>
        <span className="hidden xl:inline text-slate-500 dark:text-slate-400">{dateStr}</span>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 dark:border-slate-700/70 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md px-4 py-2.5 shadow-sm ${className}`}
    >
      <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400">
          <Calendar className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Today</p>
          <p className="font-semibold leading-tight">{dateStr}</p>
        </div>
      </div>
      <div className="hidden sm:block h-7 w-px bg-slate-200 dark:bg-slate-700" />
      <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
          <Clock className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Live Time</p>
          <p className="tabular-nums font-bold leading-tight text-brand-600 dark:text-brand-400">
            {timeStr}
          </p>
        </div>
      </div>
    </div>
  );
}
