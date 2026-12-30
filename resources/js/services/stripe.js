import { loadStripe } from '@stripe/stripe-js';
import { toMinorUnits } from '@/utils/money';

/**
 * Stripe gateway service (frontend).
 *
 * Flow (deferred PaymentIntent):
 *   1. <Elements options={buildElementsOptions(...)}> renders the Payment Element right away.
 *   2. payWithStripe() validates the form, asks YOUR server to create the order + PaymentIntent,
 *      then confirms the payment with the returned client_secret.
 */

let cache = { key: null, promise: null };

/** Load Stripe.js once per publishable key. Returns null when no key is configured. */
export function getStripe(publishableKey) {
  if (!publishableKey) return null;
  if (cache.key !== publishableKey) cache = { key: publishableKey, promise: loadStripe(publishableKey) };
  return cache.promise;
}

export function buildElementsOptions({ amount, currency = 'USD', dark = false }) {
  return {
    mode: 'payment',
    currency: currency.toLowerCase(),
    amount: Math.max(toMinorUnits(amount, currency), 50), // Stripe rejects very small amounts
    locale: 'auto',
    appearance: {
      theme: dark ? 'night' : 'stripe',
      variables: {
        colorPrimary: '#6366f1',
        colorBackground: dark ? '#0E1427' : '#ffffff',
        colorText: dark ? '#f1f5f9' : '#0f172a',
        colorTextSecondary: dark ? '#94a3b8' : '#64748b',
        colorDanger: '#f43f5e',
        borderRadius: '12px',
        fontFamily: 'Figtree, system-ui, -apple-system, Segoe UI, sans-serif',
        spacingUnit: '4px',
      },
      rules: {
        '.Input': {
          border: dark ? '1px solid #334155' : '1px solid #cbd5e1',
          backgroundColor: dark ? '#0E1427' : '#f8fafc',
          boxShadow: 'none',
        },
        '.Input:focus': {
          border: '1px solid #6366f1',
          boxShadow: '0 0 0 2px rgba(99, 102, 241, 0.25)',
        },
        '.Label': {
          fontWeight: '600',
          fontSize: '12px',
          color: dark ? '#cbd5e1' : '#475569',
        },
        '.Tab': {
          border: dark ? '1px solid #1e293b' : '1px solid #e2e8f0',
          backgroundColor: dark ? '#131B35' : '#f8fafc',
        },
        '.Tab--selected': {
          border: '1px solid #6366f1',
          backgroundColor: dark ? 'rgba(99, 102, 241, 0.15)' : '#eef2ff',
        },
      },
    },
  };
}

/** Error raised for problems the Payment Element already shows inline (no popup needed). */
export class PaymentFormError extends Error {}

/**
 * @param stripe, elements   from useStripe() / useElements()
 * @param getIntent          async () => ({ client_secret, order_uuid, ... }) – creates order + PaymentIntent on the server
 * @param returnUrl          (intent) => absolute URL Stripe sends the customer to after redirect-based methods
 * @param billingDetails     { name, email }
 */
export async function payWithStripe({ stripe, elements, getIntent, returnUrl, billingDetails }) {
  if (!stripe || !elements) {
    throw new PaymentFormError('The payment form is still loading. Please try again in a moment.');
  }

  const { error: formError } = await elements.submit();
  if (formError) throw new PaymentFormError(formError.message);

  const intent = await getIntent();
  if (!intent?.client_secret) throw new Error('The server did not return a payment session.');

  const { error, paymentIntent } = await stripe.confirmPayment({
    elements,
    clientSecret: intent.client_secret,
    confirmParams: {
      return_url: returnUrl(intent),
      payment_method_data: {
        billing_details: {
          name: billingDetails?.name || '',
          email: billingDetails?.email || '',
          phone: billingDetails?.phone || '',
        },
      },
    },
    redirect: 'if_required',
  });


  if (error) throw new Error(error.message);
  return { intent, paymentIntent };
}
