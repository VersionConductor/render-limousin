import PaymentBanner from '@/Components/Order/PaymentBanner';
import { formatPrice } from '@/utils/format';
import RetryPayment from '@/Components/Order/RetryPayment';
import AppLayout from '@/Layouts/AppLayout';
import { Head, Link } from '@inertiajs/react';
import {
  ArrowRight,
  Banknote,
  CreditCard,
  MapPin,
  Package,
  ShoppingBag,
} from 'lucide-react';
import React from 'react';

const METHOD_LABELS = {
  cod: 'Cash on Delivery (COD)',
  stripe: 'Card / Stripe',
  sslcommerz: 'SSLCommerz',
  bkash: 'bKash',
  nagad: 'Nagad',
};

export default function OrderConfirmationPage({ order = {}, paymentMethods = [], stripeKey = null, usdBdtRate = null }) {
  if (!order || !order.uuid) {
    return (
      <AppLayout>
        <Head title="Order Confirmation" />
        <div className="min-h-screen bg-[#FFFFFF] text-slate-900 dark:bg-[#0E1427] dark:text-slate-100 flex items-center justify-center p-4 transition-colors">
          <div className="bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800 shadow-sm rounded-3xl p-8 max-w-md text-center space-y-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Order Details Not Found</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">We could not load this order. Please check your dashboard.</p>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-xs font-bold text-white shadow-md shadow-indigo-600/20"
            >
              Go to Dashboard
            </Link>
          </div>
        </div>
      </AppLayout>
    );
  }

  const paymentMethod = String(order.payment_method?.value || order.payment_method || 'cod').toLowerCase();
  const paymentStatus = String(order.payment_status?.value || order.payment_status || 'pending').toLowerCase();
  const fulfillmentStatus = String(order.status?.value || order.status || 'pending');

  const isPaid = paymentStatus === 'paid';
  const isCod = paymentMethod === 'cod';

  const items = order.order_items || order.orderItems || [];
  const address = order.shipping_address || order.shippingAddress || null;

  const streetLine = address?.address_line || order.shipping_address_line;
  const countryCode = address?.country || address?.country_code || order.shipping_country_code;
  const locationParts = [
    address?.city || order.shipping_city,
    address?.state_province || order.shipping_state_province,
    address?.zip_code || order.shipping_zip_code,
    countryCode ? `(${countryCode})` : null,
  ].filter(Boolean);
  const phoneNumber = address?.phone || order.shipping_phone || order.customer_phone;

  const subtotal = Number(order.subtotal_amount || 0);
  const shipping = Number(order.shipping_amount || 0);
  const taxAmount = Number(order.tax_amount || 0);
  const total = Number(order.total_amount || (subtotal + shipping + taxAmount));

  const orderDate = order.created_at
    ? new Date(order.created_at).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : 'Recently';

  return (
    <AppLayout>
      <Head title={`Order #${order.uuid.slice(0, 8)}`} />

      <div className="min-h-screen bg-[#FFFFFF] text-slate-900 dark:bg-[#0E1427] dark:text-slate-100 py-12 px-4 sm:px-6 lg:px-8 selection:bg-indigo-500 selection:text-white transition-colors duration-200">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Success Banner */}
          <div className="text-center space-y-3 bg-white dark:bg-[#131B35] border border-slate-200 dark:border-indigo-500/30 rounded-3xl p-8 sm:p-12 shadow-sm relative overflow-hidden">
            <PaymentBanner method={paymentMethod} status={paymentStatus} />

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3 text-xs">
              <div className="bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-xl font-mono text-slate-700 dark:text-slate-300">
                Order ID: <span className="text-indigo-600 dark:text-indigo-400 font-bold">{order.uuid}</span>
              </div>
              <div className="bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-xl text-slate-600 dark:text-slate-400">
                Placed on: <span className="text-slate-800 dark:text-slate-200">{orderDate}</span>
              </div>
            </div>
          </div>

          {!isPaid && !isCod && paymentStatus !== 'refunded' && fulfillmentStatus !== 'cancelled' && (
            <RetryPayment order={order} methods={paymentMethods} stripeKey={stripeKey} usdBdtRate={usdBdtRate} />
          )}

          {/* Order Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Delivery Address Card */}
            <div className="bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-6 backdrop-blur-xl space-y-3 shadow-sm">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider">
                <MapPin className="w-4 h-4" />
                <span>Delivery Destination</span>
              </div>

              {streetLine || locationParts.length > 0 ? (
                <div className="space-y-1 text-xs">
                  {streetLine && (
                    <p className="font-bold text-slate-900 dark:text-white text-sm">
                      {streetLine}
                    </p>
                  )}
                  {locationParts.length > 0 && (
                    <p className="text-slate-600 dark:text-slate-300">
                      {locationParts.join(' ')}
                    </p>
                  )}
                  {phoneNumber && (
                    <p className="text-slate-500 font-mono pt-1">
                      Phone: {phoneNumber}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-500">Address recorded on order.</p>
              )}
            </div>

            {/* Payment & Order Status Card */}
            <div className="bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-6 backdrop-blur-xl space-y-3 shadow-sm">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider">
                {isCod ? <Banknote className="w-4 h-4" /> : <CreditCard className="w-4 h-4" />}
                <span>Payment & Status</span>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Payment Method:</span>
                  <span className="font-bold text-slate-900 dark:text-white uppercase">
                    {METHOD_LABELS[paymentMethod] ?? paymentMethod}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Payment Status:</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                      isPaid
                        ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30'
                        : 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    {paymentStatus}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Fulfillment Status:</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30">
                    {fulfillmentStatus}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Items Summary Table */}
          <div className="bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-6 backdrop-blur-xl space-y-4 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Package className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Purchased Items ({items.length})</span>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
              {items.map((item) => {
                const unitPrice = Number(item.unit_price ?? item.price ?? 0);
                const imageSrc = item.product?.image?.startsWith('http')
                  ? item.product.image
                  : `/storage/${item.product?.image ?? ''}`;

                return (
                  <div key={item.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={imageSrc}
                        alt={item.product?.name}
                        className="w-14 h-14 rounded-2xl object-cover bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shrink-0"
                        onError={(e) => {
                          e.currentTarget.style.visibility = 'hidden';
                        }}
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{item.product?.name || 'Product'}</p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                          <span>Qty: <strong className="text-slate-900 dark:text-slate-200">{item.quantity}</strong> × {formatPrice(unitPrice)}</span>
                          {item.color && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 font-medium text-[10px]">
                              Color: {item.color}
                            </span>
                          )}
                          {item.size && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-medium text-[10px]">
                              Size: {item.size}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-sm font-black text-slate-900 dark:text-white">
                        {formatPrice(unitPrice * (item.quantity || 1))}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Total Breakdown */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Subtotal</span>
                <span className="text-slate-900 dark:text-white font-bold">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Shipping Fee {order.shipping_method ? `(${order.shipping_method})` : ''}</span>
                <span className="text-slate-900 dark:text-white font-bold">{formatPrice(shipping)}</span>
              </div>
              {taxAmount > 0 && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600 dark:text-slate-400">Tax</span>
                  <span className="text-slate-900 dark:text-white font-bold">{formatPrice(taxAmount)}</span>
                </div>
              )}

              <div className="flex justify-between items-baseline pt-3 border-t border-slate-200 dark:border-slate-800 text-sm">
                <span className="font-extrabold text-slate-900 dark:text-white">Grand Total</span>
                <span className="text-xl font-black text-indigo-600 dark:text-indigo-400">
                  {formatPrice(total)}
                </span>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href={route('dashboard.index')}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>View On Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <a
              href={route('orders.invoice', order.uuid)}
              className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Download Invoice
            </a>

            <Link
              href={route('lument.shop')}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700 text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Continue Shopping</span>
            </Link>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
