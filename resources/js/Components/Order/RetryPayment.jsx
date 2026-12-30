import StripeRetryForm from '@/Components/Order/StripeRetryForm';
import { apiRequest } from '@/services/api';
import { router } from '@inertiajs/react';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useMemo, useState } from 'react';

const LABELS = { stripe: 'Card (Stripe)', sslcommerz: 'SSLCommerz', bkash: 'bKash', nagad: 'Nagad', cod: 'Cash on delivery' };

export default function RetryPayment({ order, methods, stripeKey, usdBdtRate }) {
  const [method, setMethod] = useState(methods[0] ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [clientSecret, setClientSecret] = useState(null);
  const stripePromise = useMemo(() => (stripeKey ? loadStripe(stripeKey) : null), [stripeKey]);

  if (methods.length === 0) return null;

  const choose = (value) => {
    setMethod(value);
    setClientSecret(null);
    setError(null);
  };

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const data = await apiRequest(`/orders/${order.uuid}/pay`, {
        method: 'POST',
        body: JSON.stringify({ payment_method: method }),
      });
      if (data.payment_url) return window.location.assign(data.payment_url);
      if (data.client_secret) setClientSecret(data.client_secret);
      else router.reload();
    } catch (err) {
      setError(err.message || 'We could not start the payment.');
    }
    setBusy(false);
  };

  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#131B35]">
      <h2 className="text-base font-bold">Complete your payment</h2>

      <div className="flex flex-wrap gap-2">
        {methods.map((value) => (
          <button key={value} type="button" onClick={() => choose(value)} aria-pressed={method === value}
            className={`rounded-xl border px-4 py-2 text-xs font-bold ${method === value ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 dark:border-slate-700'}`}>
            {LABELS[value] ?? value}
          </button>
        ))}
      </div>

      {['sslcommerz', 'bkash', 'nagad'].includes(method) && (
        <p className="text-xs text-slate-500">
          You will be charged about ৳{(Number(order.total_amount) * Number(usdBdtRate)).toFixed(2)} (BDT).
        </p>
      )}

      {error && <p className="text-xs text-rose-600">{error}</p>}

      {clientSecret ? (
        <Elements stripe={stripePromise} options={{ clientSecret }}>
          <StripeRetryForm returnUrl={`${window.location.origin}/orders/confirmation/${order.uuid}`} />
        </Elements>
      ) : (
        <button type="button" onClick={submit} disabled={busy} className="w-full rounded-2xl bg-indigo-600 py-3 text-sm font-bold text-white disabled:opacity-50">
          {busy ? 'Please wait…' : method === 'cod' ? 'Switch to cash on delivery' : 'Pay again'}
        </button>
      )}
    </div>
  );
}
