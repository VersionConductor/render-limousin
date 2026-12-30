import { theme } from './theme';

export default function BdtNotice({ total, rate }) {
  const amount = (Number(total) * Number(rate)).toFixed(2);

  return (
    <p className={`mt-2 text-xs ${theme.muted}`}>
      You will be charged about ৳{amount} (BDT) on the payment page.
    </p>
  );
}
