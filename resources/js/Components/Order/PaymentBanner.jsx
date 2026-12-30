import { CheckCircle2, Clock, XCircle } from 'lucide-react';

const STATES = {
  cancelled: { icon: XCircle, title: 'Order cancelled', color: 'text-rose-500', text: 'This order has been cancelled.' },
  confirmed: { icon: CheckCircle2, title: 'Order Confirmed!', color: 'text-emerald-500', text: 'Your order has been placed.' },
  waiting: { icon: Clock, title: 'Waiting for payment', color: 'text-amber-500', text: 'We have not received your payment yet. Refresh this page in a moment.' },
  failed: { icon: XCircle, title: 'Payment not completed', color: 'text-rose-500', text: 'Your payment did not go through. Contact us before paying again if money left your account.' },
  refunded: { icon: XCircle, title: 'Payment refunded', color: 'text-slate-500', text: 'The payment for this order was refunded.' },
};

function getState(method, status) {
  if (status === 'order_cancelled') return 'cancelled';
  if (status === 'refunded') return 'refunded';
  if (status === 'failed' || status === 'cancelled') return 'failed';
  return method === 'cod' || status === 'paid' ? 'confirmed' : 'waiting';
}

export default function PaymentBanner({ method, status }) {
  const { icon: Icon, title, color, text } = STATES[getState(method, status)];

  return (
    <div className="space-y-3">
      <Icon className={`mx-auto h-16 w-16 ${color}`} />
      <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-4xl dark:text-white">{title}</h1>
      <p className="mx-auto max-w-md text-sm text-slate-600 dark:text-slate-400">{text}</p>
    </div>
  );
}
