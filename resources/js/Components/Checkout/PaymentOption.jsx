import { getPaymentMeta } from '@/utils/paymentMeta';
import { PAYMENT_BRANDS, PaymentBrandIcon } from './PaymentBrandIcons';
import ChoiceCard from './ui/ChoiceCard';
import { theme } from './theme';

export default function PaymentOption({ option, selected, onSelect }) {
  const meta = getPaymentMeta(option.value);
  const Icon = meta.icon;
  const isStripe = option.value === 'stripe';

  return (
    <ChoiceCard selected={selected} onSelect={onSelect}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className={theme.iconBox}>
            <Icon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-sm font-semibold ${theme.strong}`}>{option.label}</span>
              {meta.badge && <span className={theme.badge}>{meta.badge}</span>}
            </div>
            {meta.hint && <p className={`text-xs ${theme.muted}`}>{meta.hint}</p>}
          </div>
        </div>

        {isStripe && (
          <div className="flex flex-wrap items-center gap-1.5 pl-13 sm:pl-0 shrink-0">
            {PAYMENT_BRANDS.map((brand) => (
              <PaymentBrandIcon key={brand.id} brand={brand.id} className="h-5 w-8" />
            ))}
          </div>
        )}
      </div>
    </ChoiceCard>
  );
}
