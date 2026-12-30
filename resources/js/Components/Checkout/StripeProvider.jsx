import { Elements } from '@stripe/react-stripe-js';
import { useMemo } from 'react';
import useDarkMode from '@/hooks/useDarkMode';
import { buildElementsOptions, getStripe } from '@/services/stripe';

/** Wraps checkout in Stripe <Elements>. Falls back cleanly when no publishable key is configured. */
export default function StripeProvider({ stripeKey, amount, currency = 'USD', children }) {
  const dark = useDarkMode();
  const stripe = useMemo(() => getStripe(stripeKey), [stripeKey]);
  const options = useMemo(() => buildElementsOptions({ amount, currency, dark }), [amount, currency, dark]);

  if (!stripe) {
    return children;
  }

  // Re-mount Elements only when theme/currency changes so Stripe iframe appearance stays in sync.
  return (
    <Elements key={`${currency}-${dark ? 'dark' : 'light'}`} stripe={stripe} options={options}>
      {children}
    </Elements>
  );
}
