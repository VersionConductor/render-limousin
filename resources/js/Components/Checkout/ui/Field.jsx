import { theme } from '../theme';

export default function Field({ label, required = false, hint, className = '', children }) {
  return (
    <label className={`block ${className}`}>
      <span className={theme.label}>
        {label}
        {required && <span className="ml-0.5 text-rose-500 dark:text-rose-400">*</span>}
      </span>
      {children}
      {hint && <span className={`mt-1.5 block text-xs ${theme.muted}`}>{hint}</span>}
    </label>
  );
}
