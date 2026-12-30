import { confirmDialog, toast } from '@/utils/sweetalert';
import { router } from '@inertiajs/react';
import { useState } from 'react';

/** Pay and cancel buttons, shown only when the order allows them. */
export default function OrderActions({ order }) {
  const [busy, setBusy] = useState(false);
  const open = ['pending', 'confirmed', 'processing'].includes(order.status);
  const unpaid = !['paid', 'refunded'].includes(order.payment_status);

  if (!open || !unpaid) return null;

  const cancel = async () => {
    const confirmed = await confirmDialog({
      title: 'Cancel this order?',
      text: 'This cannot be undone.',
      confirmButtonText: 'Yes, cancel it',
      icon: 'warning',
    });
    if (!confirmed) return;

    router.post(`/orders/${order.uuid}/cancel`, {}, {
      preserveScroll: true,
      onStart: () => setBusy(true),
      onSuccess: () => toast.success('Order cancelled.'),
      onError: (errors) => toast.error(errors.order ?? 'Could not cancel the order.'),
      onFinish: () => setBusy(false),
    });
  };

  return (
    <div className="flex gap-2">
      {order.payment_method !== 'cod' && (
        <button type="button" onClick={() => router.visit(`/orders/confirmation/${order.uuid}`)}
          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500">
          {order.payment_status === 'failed' ? 'Retry payment' : 'Pay now'}
        </button>
      )}
      <button type="button" onClick={cancel} disabled={busy}
        className="rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs font-bold text-rose-500 hover:bg-rose-500/10 disabled:opacity-50">
        {busy ? 'Cancelling…' : 'Cancel'}
      </button>
    </div>
  );
}
