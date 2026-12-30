/** Crisp inline SVG badges for supported Stripe payment methods. */
export const PAYMENT_BRANDS = [
  { id: 'visa', label: 'Visa' },
  { id: 'mastercard', label: 'Mastercard' },
  { id: 'amex', label: 'Amex' },
  { id: 'apple_pay', label: 'Apple Pay' },
  { id: 'google_pay', label: 'Google Pay' },
];

export function PaymentBrandIcon({ brand, className = 'h-6 w-10' }) {
  switch (brand) {
    case 'visa':
      return (
        <svg viewBox="0 0 48 32" className={className} role="img" aria-label="Visa">
          <rect width="48" height="32" rx="6" className="fill-white stroke-slate-200 dark:fill-slate-100 dark:stroke-slate-700" strokeWidth="1" />
          <text x="24" y="21" textAnchor="middle" fill="#1A1F71" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize="12" fontStyle="italic" letterSpacing="0.5">
            VISA
          </text>
        </svg>
      );
    case 'mastercard':
      return (
        <svg viewBox="0 0 48 32" className={className} role="img" aria-label="Mastercard">
          <rect width="48" height="32" rx="6" className="fill-white stroke-slate-200 dark:fill-slate-100 dark:stroke-slate-700" strokeWidth="1" />
          <circle cx="19" cy="16" r="8" fill="#EB001B" />
          <circle cx="29" cy="16" r="8" fill="#F79E1B" fillOpacity="0.92" />
        </svg>
      );
    case 'amex':
      return (
        <svg viewBox="0 0 48 32" className={className} role="img" aria-label="American Express">
          <rect width="48" height="32" rx="6" fill="#006FCF" />
          <text x="24" y="19.5" textAnchor="middle" fill="#FFFFFF" fontFamily="system-ui, sans-serif" fontWeight="800" fontSize="9.5" letterSpacing="0.4">
            AMEX
          </text>
        </svg>
      );
    case 'apple_pay':
      return (
        <svg viewBox="0 0 56 32" className={className} role="img" aria-label="Apple Pay">
          <rect width="56" height="32" rx="6" className="fill-slate-900 stroke-slate-700 dark:fill-black dark:stroke-slate-600" strokeWidth="1" />
          <text x="28" y="20" textAnchor="middle" fill="#FFFFFF" fontFamily="system-ui, sans-serif" fontWeight="700" fontSize="10.5">
             Pay
          </text>
        </svg>
      );
    case 'google_pay':
      return (
        <svg viewBox="0 0 56 32" className={className} role="img" aria-label="Google Pay">
          <rect width="56" height="32" rx="6" className="fill-white stroke-slate-200 dark:fill-slate-100 dark:stroke-slate-700" strokeWidth="1" />
          <text x="28" y="20" textAnchor="middle" fill="#3C4043" fontFamily="system-ui, sans-serif" fontWeight="700" fontSize="10.5">
            <tspan fill="#4285F4">G</tspan> Pay
          </text>
        </svg>
      );
    default:
      return null;
  }
}

export function PaymentBrandSelector({ selectedBrand, onSelect }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {PAYMENT_BRANDS.map((brand) => {
        const active = selectedBrand === brand.id;
        return (
          <button
            key={brand.id}
            type="button"
            onClick={() => onSelect?.(brand.id)}
            aria-pressed={active}
            title={`Pay with ${brand.label}`}
            className={`group flex items-center gap-1.5 rounded-xl border px-2 py-1.5 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              active
                ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500/40 dark:border-indigo-400 dark:bg-indigo-500/15'
                : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700/80 dark:bg-[#0E1427] dark:hover:border-slate-600'
            }`}
          >
            <PaymentBrandIcon brand={brand.id} className="h-5 w-8 shrink-0" />
            <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">{brand.label}</span>
          </button>
        );
      })}
    </div>
  );
}
