import { CheckCircle2, ShieldCheck, Truck } from 'lucide-react';
import OrderItem from './OrderItem';
import OrderTotals from './OrderTotals';
import { theme } from './theme';

export default function OrderSummary({
  items = [],
  currency = 'USD',
  chargeCurrency = null,
  chargeAmount = null,
  subtotal = 0,
  shippingAmount = 0,
  total = 0,
  taxAmount = 0,
  shippingEstimate = '',
  children,
}) {
  const count = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);

  return (
    <section className={`sticky top-24 space-y-5 shadow-sm ${theme.card}`}>
      <div className="flex items-center justify-between">
        <h2 className={`text-base font-bold ${theme.strong}`}>Order summary</h2>
        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${theme.divider} ${theme.muted}`}>
          {count} {count === 1 ? 'item' : 'items'}
        </span>
      </div>

      {/* Items List */}
      <div className={`custom-scrollbar max-h-72 space-y-3.5 overflow-y-auto border-b pb-4 pr-1 ${theme.divider}`}>
        {items.map((item) => {
          const imageSrc = item.product?.image?.startsWith('http')
            ? item.product.image
            : `/storage/${item.product?.image ?? ''}`;

          return (
            <OrderItem
              key={item.id}
              item={item}
              imageSrc={imageSrc}
              currency={currency}
            />
          );
        })}
      </div>

      {/* Price Breakdown (Subtotal + Shipping + Total) */}
      <OrderTotals
        subtotal={subtotal}
        shippingAmount={shippingAmount}
        total={total}
        taxAmount={taxAmount}
        currency={currency}
        chargeCurrency={chargeCurrency}
        chargeAmount={chargeAmount}
      />

      {/* CTA button passed in by CheckoutPage (PlaceOrderButton inside StripeProvider) */}
      {children}

      <div className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-1 text-[11px] ${theme.muted}`}>
        <span className="flex items-center gap-1">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
          Buyer protection
        </span>
        <span className="flex items-center gap-1">
          <ShieldCheck className="h-3.5 w-3.5 text-indigo-500" />
          Secure checkout
        </span>
        {shippingEstimate && (
          <span className="flex items-center gap-1">
            <Truck className="h-3.5 w-3.5 text-indigo-500" />
            Est. {shippingEstimate}
          </span>
        )}
      </div>
    </section>
  );
}
