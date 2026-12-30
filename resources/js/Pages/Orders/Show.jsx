import StatusBadge from '@/Components/StatusBadge';
import { formatPrice } from '@/utils/format';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, Link } from '@inertiajs/react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Package,
  Truck,
  XCircle,
} from 'lucide-react';

const STEPS = [
  { key: 'pending', label: 'Placed', icon: Clock },
  { key: 'confirmed', label: 'Confirmed', icon: CheckCircle2 },
  { key: 'processing', label: 'Processing', icon: Package },
  { key: 'shipped', label: 'Shipped', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle2 },
];

const STEP_INDEX = {
  pending: 0,
  confirmed: 1,
  processing: 2,
  shipped: 3,
  delivered: 4,
};

export default function OrderShowPage({ order }) {
  const status = String(order.status?.value ?? order.status ?? 'pending').toLowerCase();
  const paymentStatus = String(order.payment_status?.value ?? order.payment_status ?? 'pending').toLowerCase();
  const paymentMethod = String(order.payment_method?.value ?? order.payment_method ?? 'cod').toUpperCase();
  const isCancelled = status === 'cancelled';
  const currentStep = STEP_INDEX[status] ?? 0;

  const histories = Array.isArray(order.status_histories) ? order.status_histories : [];
  const items = order.order_items || order.orderItems || [];
  const address = order.shipping_address || order.shippingAddress || null;

  const timestampForStep = (key) => {
    const entry = histories.find((h) => h.to_status === key);
    if (!entry?.created_at) return null;
    return new Date(entry.created_at).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const subtotal = Number(order.subtotal_amount || 0);
  const shipping = Number(order.shipping_amount || 0);
  const tax = Number(order.tax_amount || 0);
  const total = Number(order.total_amount || subtotal + shipping + tax);

  const recipientName = address?.recipient_name || order.shipping_recipient_name || order.customer_name;
  const streetLine = address?.address_line || order.shipping_address_line;
  const countryCode = address?.country || address?.country_code || order.shipping_country_code;
  const locationParts = [
    address?.city || order.shipping_city,
    address?.state_province || order.shipping_state_province,
    address?.zip_code || order.shipping_zip_code,
    countryCode ? `(${countryCode})` : null,
  ].filter(Boolean);
  const phoneNumber = address?.phone || order.shipping_phone || order.customer_phone;

  return (
    <>
      <Head title={`Order #${String(order.uuid).slice(0, 8)}`} />

      <div className="space-y-6">
        {/* Back & Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/dashboard/orders"
              className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Orders
            </Link>
            <h1 className="text-xl font-black text-slate-900 dark:text-white">
              Order <span className="font-mono text-indigo-600 dark:text-indigo-400">#{String(order.uuid).slice(0, 8)}</span>
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Placed on {new Date(order.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={status} />
            <StatusBadge status={paymentStatus} />
          </div>
        </div>

        {/* Visual Progress Timeline */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800/80 dark:bg-[#131B35]">
          <h2 className="mb-5 text-sm font-bold text-slate-900 dark:text-white">Order Progress</h2>

          {isCancelled ? (
            <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              <XCircle className="h-6 w-6 shrink-0" />
              <div>
                <p className="text-sm font-bold">Order Cancelled</p>
                <p className="text-xs opacity-90">
                  {timestampForStep('cancelled')
                    ? `Cancelled on ${timestampForStep('cancelled')}`
                    : 'This order was cancelled and inventory has been restored.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">
              {STEPS.map((step, idx) => {
                const Icon = step.icon;
                const reached = idx <= currentStep;
                const active = idx === currentStep;
                const ts = timestampForStep(step.key);
                return (
                  <div key={step.key} className="relative flex items-start gap-3 sm:flex-col sm:items-center sm:text-center">
                    {idx < STEPS.length - 1 && (
                      <div
                        className={`hidden h-0.5 sm:block sm:absolute sm:top-5 sm:left-1/2 sm:w-full ${
                          idx < currentStep ? 'bg-indigo-500' : 'bg-slate-200 dark:bg-slate-800'
                        }`}
                        aria-hidden
                      />
                    )}
                    <div
                      className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition ${
                        reached
                          ? 'border-indigo-500 bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                          : 'border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-700 dark:bg-[#0E1427] dark:text-slate-500'
                      } ${active ? 'ring-4 ring-indigo-500/20' : ''}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className={`text-xs font-bold ${reached ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'}`}>
                        {step.label}
                      </p>
                      {ts && <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">{ts}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {histories.length > 0 && (
            <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-800">
              <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Activity Log
              </p>
              <ul className="space-y-2 text-xs">
                {histories.map((entry) => (
                  <li key={entry.id} className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
                    <span className="text-slate-700 dark:text-slate-300">
                      <strong className="capitalize text-slate-900 dark:text-white">{entry.to_status}</strong>
                      {entry.note ? ` — ${entry.note}` : ''}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {new Date(entry.created_at).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Shipping & Payment Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-[#131B35]">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <MapPin className="h-4 w-4" /> Shipping Address
            </div>
            {streetLine || locationParts.length > 0 ? (
              <div className="space-y-0.5 text-xs text-slate-600 dark:text-slate-300">
                {recipientName && <p className="font-bold text-slate-900 dark:text-white">{recipientName}</p>}
                {streetLine && <p>{streetLine}</p>}
                {locationParts.length > 0 && <p>{locationParts.join(' ')}</p>}
                {phoneNumber && <p className="font-mono text-slate-500">{phoneNumber}</p>}
              </div>
            ) : (
              <p className="text-xs text-slate-500">Address recorded on order.</p>
            )}
          </div>

          <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-[#131B35]">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <CreditCard className="h-4 w-4" /> Payment Summary
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Method</span>
                <span className="font-bold text-slate-900 dark:text-white">{paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Currency</span>
                <span className="font-bold text-slate-900 dark:text-white">{order.currency || 'USD'}</span>
              </div>
              {order.shipping_method && (
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Delivery</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{order.shipping_method}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Itemized Summary */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800/80 dark:bg-[#131B35]">
          <h2 className="mb-4 text-sm font-bold text-slate-900 dark:text-white">Items ({items.length})</h2>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {items.map((item) => {
              const src = item.product?.image?.startsWith('http')
                ? item.product.image
                : `/storage/${item.product?.image ?? ''}`;
              return (
                <div key={item.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={src}
                      alt={item.product?.name || 'Product'}
                      className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 bg-slate-100 object-cover dark:border-slate-800 dark:bg-slate-950"
                      onError={(e) => {
                        e.currentTarget.src = 'https://unsplash.com';
                      }}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900 dark:text-white">{item.product?.name || 'Product'}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Qty: {item.quantity} × {formatPrice(item.price)}
                        {item.color ? ` · ${item.color}` : ''}
                        {item.size ? ` · ${item.size}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-black text-slate-900 dark:text-white">
                    {formatPrice(Number(item.price) * Number(item.quantity))}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-xs dark:border-slate-800">
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Subtotal</span>
              <span className="font-bold text-slate-900 dark:text-white">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Shipping</span>
              <span className="font-bold text-slate-900 dark:text-white">{formatPrice(shipping)}</span>
            </div>
            {tax > 0 && (
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Tax</span>
                <span className="font-bold text-slate-900 dark:text-white">{formatPrice(tax)}</span>
              </div>
            )}
            <div className="flex items-baseline justify-between border-t border-slate-200 pt-3 dark:border-slate-800">
              <span className="text-sm font-extrabold text-slate-900 dark:text-white">Grand Total</span>
              <span className="text-xl font-black text-indigo-600 dark:text-indigo-400">{formatPrice(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

OrderShowPage.layout = (page) => <DashboardLayout>{page}</DashboardLayout>;
