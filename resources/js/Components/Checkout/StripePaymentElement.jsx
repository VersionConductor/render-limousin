import { PaymentElement } from '@stripe/react-stripe-js';
import { AlertCircle, Lock, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { PaymentBrandSelector } from './PaymentBrandIcons';
import { theme } from './theme';

/** Stripe Payment Element with selectable brand icons and theme-matched styling. */
export default function StripePaymentElement({ name, email, stripeKey, hasStripeProvider = true }) {
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [selectedBrand, setSelectedBrand] = useState('visa');
  const isSandbox = typeof stripeKey === 'string' && stripeKey.startsWith('pk_test_');

  return (
    <div className={`mt-3 space-y-4 rounded-2xl border p-4 sm:p-5 ${theme.divider} bg-slate-50/70 dark:bg-[#0E1427]/80`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={`text-xs font-semibold ${theme.strong}`}>Accepted Cards & Wallets</p>
        {isSandbox && (
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
            <ShieldCheck className="h-3 w-3" /> Sandbox Test Mode
          </span>
        )}
      </div>

      <PaymentBrandSelector selectedBrand={selectedBrand} onSelect={setSelectedBrand} />

      {!hasStripeProvider || !stripeKey ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          <div>
            <p className="font-semibold">Stripe Sandbox keys not configured</p>
            <p className="mt-0.5 opacity-90">
              Add <code className="rounded bg-amber-100 px-1 dark:bg-amber-500/20">STRIPE_KEY</code> and{' '}
              <code className="rounded bg-amber-100 px-1 dark:bg-amber-500/20">STRIPE_SECRET</code> to your{' '}
              <code className="rounded bg-amber-100 px-1 dark:bg-amber-500/20">.env</code> to enable live Stripe Elements. Demo simulation will run on submit.
            </p>
          </div>
        </div>
      ) : (
        <>
          {!ready && !loadError && (
            <div className="h-28 animate-pulse rounded-xl bg-slate-200/70 dark:bg-slate-800/70" aria-hidden />
          )}
          {loadError && <p className="text-xs text-rose-600 dark:text-rose-400">{loadError}</p>}

          <PaymentElement
            onReady={() => setReady(true)}
            onLoadError={() => setLoadError('The payment form could not load. Please refresh or choose another method.')}
            options={{
              layout: 'tabs',
              wallets: {
                applePay: selectedBrand === 'apple_pay' ? 'auto' : 'auto',
                googlePay: selectedBrand === 'google_pay' ? 'auto' : 'auto',
              },
              defaultValues: { billingDetails: { name, email } },
              fields: { billingDetails: { name: 'never', email: 'never' } },
            }}
          />
        </>
      )}

      <p className={`flex items-center gap-1.5 text-[11px] ${theme.muted}`}>
        <Lock className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
        Encrypted by Stripe. International cards, Visa, Mastercard, Amex, Apple Pay & Google Pay supported.
      </p>
    </div>
  );
}
