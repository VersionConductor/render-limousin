const ZERO_DECIMAL = ['BIF', 'CLP', 'DJF', 'GNF', 'JPY', 'KMF', 'KRW', 'MGA', 'PYG', 'RWF', 'UGX', 'VND', 'VUV', 'XAF', 'XOF', 'XPF'];

export function formatMoney(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(Number(amount) || 0);
}

/** Stripe wants the smallest currency unit (cents), except for zero-decimal currencies. */
export function toMinorUnits(amount, currency = 'USD') {
  const value = Number(amount) || 0;
  return ZERO_DECIMAL.includes(currency.toUpperCase()) ? Math.round(value) : Math.round(value * 100);
}
