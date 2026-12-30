import { Globe } from 'lucide-react';
import { theme } from './theme';

export default function CurrencySelector({ value, currencies = [], onChange }) {
  if (!currencies.length) return null;

  return (
    <div className={`flex flex-col gap-2 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${theme.divider} bg-slate-50/70 dark:bg-[#0E1427]/60`}>
      <div className="flex items-center gap-2.5">
        <div className={theme.iconBox}>
          <Globe className="h-4 w-4" />
        </div>
        <div>
          <p className={`text-xs font-semibold ${theme.strong}`}>Payment Currency</p>
          <p className={`text-[11px] ${theme.muted}`}>International cards charged in your selected currency</p>
        </div>
      </div>

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Select payment currency"
        className="w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-[#131B35] dark:text-white sm:w-48"
      >
        {currencies.map((c) => (
          <option key={c.code} value={c.code} className="bg-white text-slate-900 dark:bg-[#131B35] dark:text-white">
            {c.code} ({c.symbol.trim()}) — {c.label}
          </option>
        ))}
      </select>
    </div>
  );
}
