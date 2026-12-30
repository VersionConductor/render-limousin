import { ChevronDown } from 'lucide-react';
import { theme } from './theme';

export default function QuantitySelect({ value, max = 10, disabled, onChange }) {
  const top = Math.max(Math.min(max, 10), value);
  const options = Array.from({ length: top }, (_, i) => i + 1);

  return (
    <label className="relative w-full inline-flex justify-between items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-sm dark:bg-slate-800/70">
      <span className={theme.muted}>Qty</span>
      <select
        aria-label="Quantity"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`cursor-pointer appearance-none bg-transparent pr-4 font-semibold focus:outline-none disabled:cursor-not-allowed ${theme.strong}`}
      >
        {options.map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
      <ChevronDown className={`pointer-events-none absolute right-2.5 h-3.5 w-3.5 ${theme.muted}`} />
    </label>
  );
}
