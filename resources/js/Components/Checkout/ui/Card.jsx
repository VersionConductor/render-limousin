import { theme } from '../theme';

export default function Card({ title, subtitle, action, className = '', children }) {
  return (
    <section className={`${theme.card} ${className}`}>
      {(title || action) && (
        <header className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && <h2 className={theme.cardTitle}>{title}</h2>}
            {subtitle && <p className={`mt-0.5 text-xs ${theme.muted}`}>{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
