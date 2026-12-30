import usePlaceOrder from '@/hooks/usePlaceOrder';
import { formatMoney } from '@/utils/money';
import { toast } from '@/utils/sweetalert';
import { useElements, useStripe } from '@stripe/react-stripe-js';
import { ShieldCheck } from 'lucide-react';
import Button from './ui/Button';

const GATEWAY_NAMES = { sslcommerz: 'SSLCommerz', bkash: 'bKash', nagad: 'Nagad' };

function OrderButtonInner({ method, total, chargeAmount, currency, billing, prepare, onError, disabled, stripe, elements }) {
  const { submit, submitting } = usePlaceOrder({ method, total, billing, onError, stripe, elements });

  const handleClick = () => {
    let payload;
    try {
      payload = prepare();
    } catch (err) {
      onError(err.message);
      toast.warning(err.message);
      return;
    }
    submit(payload);
  };

  const formattedCharge = formatMoney(chargeAmount ?? total, currency || 'USD');
  const label = submitting
    ? 'Processing payment…'
    : method === 'stripe'
      ? `Pay ${formattedCharge}`
      : method === 'cod'
        ? 'Confirm Order (COD)'
        : `Continue to ${GATEWAY_NAMES[method] ?? 'payment'}`;

  return (
    <Button
      variant="primary"
      className="w-full !rounded-2xl !bg-gradient-to-r !from-indigo-600 !via-purple-600 !to-pink-600 !py-3.5 text-sm font-bold shadow-lg shadow-indigo-600/25 hover:opacity-95"
      loading={submitting}
      disabled={disabled || !method}
      onClick={handleClick}
    >
      {!submitting && <ShieldCheck className="h-4 w-4" />}
      <span>{label}</span>
    </Button>
  );
}

function StripeOrderButton(props) {
  const stripe = useStripe();
  const elements = useElements();
  return <OrderButtonInner {...props} stripe={stripe} elements={elements} />;
}

export default function PlaceOrderButton({ hasStripeProvider = true, ...props }) {
  if (hasStripeProvider) {
    return <StripeOrderButton {...props} />;
  }
  return <OrderButtonInner {...props} stripe={null} elements={null} />;
}
