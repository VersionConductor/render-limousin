import { AlertCircle, X } from 'lucide-react';
import { theme } from './theme';

export default function ErrorBanner({ message, onDismiss }) {
  if (!message) return null;
  return (
    <div role="alert" className={`mb-6 flex items-start gap-3 rounded-xl border p-4 text-sm ${theme.errorBox}`}>
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <p className="flex-1">{message}</p>
      <button type="button" onClick={onDismiss} aria-label="Dismiss" className="cursor-pointer opacity-70 transition hover:opacity-100">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
