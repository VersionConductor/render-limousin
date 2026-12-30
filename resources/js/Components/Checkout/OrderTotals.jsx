import { formatMoney } from '@/utils/money';
import { theme } from './theme';

export default function OrderTotals({
  subtotal,
  shippingAmount,
  total,
  taxAmount = 0,
  currency = 'USD',
  chargeCurrency = null,
  chargeAmount = null,
}) {
  const showConverted = chargeCurrency && chargeCurrency !== currency && chargeAmount != null;

  return (
    <dl className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800/80 dark:bg-[#0E1427]">
      <div className="flex items-center justify-between text-sm">
        <dt className={`font-medium ${theme.body}`}>Subtotal</dt>
        <dd className={`font-semibold ${theme.strong}`}>{formatMoney(subtotal, currency)}</dd>
      </div>

      <div className={`mt-3 flex items-center justify-between text-sm ${theme.muted}`}>
        <dt>Shipping</dt>
        <dd className={shippingAmount > 0 ? theme.strong : 'font-semibold text-emerald-600 dark:text-emerald-400'}>
          {shippingAmount > 0 ? formatMoney(shippingAmount, currency) : 'Free'}
        </dd>
      </div>

      {taxAmount > 0 && (
        <div className={`mt-3 flex items-center justify-between text-sm ${theme.muted}`}>
          <dt>Tax</dt>
          <dd className={theme.strong}>{formatMoney(taxAmount, currency)}</dd>
        </div>
      )}

      <div className={`mt-4 flex items-baseline justify-between border-t pt-4 ${theme.divider}`}>
        <dt className={`text-base font-bold ${theme.strong}`}>Total</dt>
        <dd className="text-right">
          <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
            {formatMoney(total, currency)}
          </span>
          {showConverted && (
            <p className={`mt-0.5 text-[11px] font-medium ${theme.muted}`}>
              Charged approx. {formatMoney(chargeAmount, chargeCurrency)} ({chargeCurrency})
            </p>
          )}
        </dd>
      </div>
    </dl>
  );
}
