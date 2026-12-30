import BdtNotice from './BdtNotice';
import PaymentOption from './PaymentOption';
import StripePaymentElement from './StripePaymentElement';
import Card from './ui/Card';
import { theme } from './theme';

export default function PaymentSection({ options, value, onChange, customer, stripeKey, hasStripeProvider = true, headerExtra, total, usdBdtRate }) {
  return (
    <Card title="Payment method" subtitle="Choose how you want to pay" action={headerExtra}>
      {options.length === 0 ? (
        <p className={`text-sm ${theme.muted}`}>No payment methods are available for this destination.</p>
      ) : (
        <div role="radiogroup" aria-label="Payment method" className="space-y-3">
          {options.map((option) => (
            <div key={option.value}>
              <PaymentOption
                option={option}
                selected={value === option.value}
                onSelect={() => onChange(option.value)}
              />
              {value === 'stripe' && option.value === 'stripe' && (
                <StripePaymentElement
                  {...customer}
                  stripeKey={stripeKey}
                  hasStripeProvider={hasStripeProvider}
                />
              )}
              {value === option.value && ['sslcommerz', 'bkash', 'nagad'].includes(option.value) && (
                <BdtNotice total={total} rate={usdBdtRate} />
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
