import { ChevronRight, Lock } from 'lucide-react';
import { theme } from './theme';

export default function CheckoutHeader({ isBuyNow }) {
  return (
    <div className={`mb-8 flex flex-col justify-between gap-4 border-b pb-6 sm:flex-row sm:items-center ${theme.divider}`}>
      <div>
        <nav className={`mb-1 flex items-center gap-1.5 text-xs font-medium ${theme.muted}`} aria-label="Breadcrumb">
          <span>{isBuyNow ? 'Direct purchase' : 'Cart'}</span>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className={theme.strong}>Checkout</span>
        </nav>
        <h1 className={`text-2xl font-bold tracking-tight sm:text-3xl ${theme.strong}`}>
          {isBuyNow ? 'Express checkout' : 'Complete your order'}
        </h1>
      </div>
      <div className={`flex items-center gap-2 self-start rounded-xl border px-3.5 py-1.5 text-xs sm:self-auto ${theme.divider} ${theme.muted}`}>
        <Lock className="h-3.5 w-3.5 text-emerald-500" />
        Secure, encrypted checkout
      </div>
    </div>
  );
}
