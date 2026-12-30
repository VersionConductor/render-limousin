import { theme } from '../theme';

/** A selectable row (radio behaviour) used for addresses, shipping and payment methods. */
export default function ChoiceCard({ selected, onSelect, trailing, children }) {
  const onKeyDown = (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      onSelect();
    }
  };

  return (
    <div
      role="radio"
      aria-checked={selected}
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
        selected ? theme.choiceOn : theme.choiceOff
      }`}
    >
      <span
        className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
          selected ? 'border-indigo-600 bg-indigo-600' : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-transparent'
        }`}
      >
        {selected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
      </span>
      <div className="min-w-0 flex-1">{children}</div>
      {trailing}
    </div>
  );
}
