import { placeOrder } from '@/services/checkout';
import { PaymentFormError, payWithStripe } from '@/services/stripe';
import { showErrorAlert, showOrderPlacedAlert } from '@/utils/sweetalert';
import { router } from '@inertiajs/react';
import { useRef, useState } from 'react';
import { useCart } from '@/hooks/CartContext'; 

const LABELS = {
  stripe: 'Card & Digital Wallets (Stripe)',
  cod: 'Cash on delivery',
  sslcommerz: 'SSLCommerz',
  bkash: 'bKash',
  nagad: 'Nagad',
};

const confirmationUrl = (data) => (data.order_uuid ? `/orders/confirmation/${data.order_uuid}` : null);

function goTo(url) {
  if (!url) return;
  if (url.startsWith('http') && !url.includes(window.location.origin)) window.location.href = url;
  else router.visit(url);
}

/** Handles order submission for both Stripe PaymentIntent and non-Stripe / demo flows. */
export default function usePlaceOrder({ method, total, billing, onError, stripe = null, elements = null }) {
  const [submitting, setSubmitting] = useState(false);
  const pending = useRef(null);
  const { refreshCart } = useCart();

  const createOrder = async (payload) => {
    const key = JSON.stringify({ payload, total });
    if (pending.current?.key === key) return pending.current.data;
    const data = await placeOrder(payload);
    pending.current = { key, data };
    return data;
  };

  const submit = async (payload) => {
    setSubmitting(true);
    onError?.(null);

    try {
      let data;
      if (method === 'stripe' && stripe && elements) {
        ({ intent: data } = await payWithStripe({
          stripe,
          elements,
          billingDetails: billing,
          getIntent: () => createOrder(payload),
          returnUrl: (intent) => `${window.location.origin}${confirmationUrl(intent) ?? '/'}`,
        }));
      } else {
        data = await createOrder(payload);
      }

      refreshCart().catch(() => {});
      // Not paid yet: go to the gateway's payment page.
      if (data.payment_url) {
        window.location.assign(data.payment_url);
        return;
      }

      await showOrderPlacedAlert({
        orderNumber: data.order_uuid || data.order_id,
        total: data.total || total,
        paymentMethod: LABELS[data.payment_method || method] || 'Online payment',
        redirectDelay: 2500,
      });
      goTo(data.redirect_url || confirmationUrl(data));
    } catch (err) {
      setSubmitting(false);
      if (err instanceof PaymentFormError) return onError?.(err.message);
      const message = err.message || 'Something went wrong while placing your order.';
      onError?.(message);
      showErrorAlert('Order could not be placed', message);
    }
  };

  return { submit, submitting };
}
