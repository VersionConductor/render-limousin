import { PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { useState } from 'react';

export default function StripeRetryForm({ returnUrl }) {
  const stripe = useStripe();
  const elements = useElements();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const pay = async () => {
    if (!stripe || !elements) return;
    setBusy(true);
    setError(null);
    const result = await stripe.confirmPayment({ elements, confirmParams: { return_url: returnUrl } });
    // Stripe redirects on success, so reaching this line with an error means it failed.
    if (result.error) setError(result.error.message);
    setBusy(false);
  };

  return (
    <div className="space-y-3">
      <PaymentElement />
      {error && <p className="text-xs text-rose-600">{error}</p>}
      <button type="button" onClick={pay} disabled={busy || !stripe} className="w-full rounded-2xl bg-indigo-600 py-3 text-sm font-bold text-white disabled:opacity-50">
        {busy ? 'Processing…' : 'Pay now'}
      </button>
    </div>
  );
}
