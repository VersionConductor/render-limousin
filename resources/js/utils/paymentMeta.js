import { getStoreCountries } from './store';
import { Banknote, CreditCard, Smartphone } from 'lucide-react';

/** Display info per payment method value. `countries` limits where a method is offered. */
const META = {
  stripe: {
    icon: CreditCard,
    hint: 'International cards, Visa, Mastercard, Amex, Apple Pay & Google Pay',
    badge: 'Worldwide',
  },
  cod: {
    icon: Banknote,
    hint: 'Pay in cash when your order arrives',
  },
  sslcommerz: { icon: CreditCard, hint: 'Cards, mobile and internet banking' },
  bkash: { icon: Smartphone, hint: 'Pay with your bKash wallet', countries: ['BD'] },
  nagad: { icon: Smartphone, hint: 'Pay with your Nagad wallet', countries: ['BD'] },
  rocket: { icon: Smartphone, hint: 'Pay with your Rocket wallet', countries: ['BD'] },
};

export const getPaymentMeta = (value) => META[value] ?? { icon: CreditCard, hint: '' };

export function filterPaymentOptions(options, { country }) {
  const allowed = getStoreCountries().find((c) => c.code === country)?.payment_methods ?? [];
  return options.filter(({ value }) => allowed.includes(value) && (country === 'BD' || !['bkash', 'nagad'].includes(value)));
}
