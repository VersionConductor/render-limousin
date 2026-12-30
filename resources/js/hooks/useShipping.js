import { apiRequest } from '@/services/api';
import { useCallback, useRef, useState } from 'react';

export default function useShipping({ initial, cart }) {
  const [rateId, setRateId] = useState(initial?.shipping_rate_id ?? null);
  const [amount, setAmount] = useState(Number(initial?.amount ?? cart?.shipping ?? 0));
  const [tax, setTax] = useState(Number(cart?.tax ?? 0));
  const [method, setMethod] = useState(initial?.method ?? 'Standard delivery');
  const [estimate, setEstimate] = useState(initial?.estimated_delivery ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const latest = useRef(0);

  /** Ask the server for shipping cost. Only the newest request is allowed to update state. */
  const calculate = useCallback(
    async (params) => {
      const id = ++latest.current;
      setLoading(true);
      setError(null);
      try {
        const data = await apiRequest('/checkout/calculate-shipping', {
          method: 'POST',
          body: JSON.stringify({
            ...params,
            buy_now: cart?.is_buy_now ? 1 : 0,
            product_id: cart?.buy_now_product_id,
            product_variant_id: cart?.buy_now_variant_id,
            qty: cart?.buy_now_qty,
          }),
        });
        if (id !== latest.current || !data?.success) return;
        setAmount(Number(data.shipping_amount));
        setTax(Number(data.tax_amount));
        setMethod(data.shipping_method);
        setRateId(data.shipping_rate_id);
        setEstimate(data.estimated_delivery);
      } catch (err) {
        if (id === latest.current) setError(err.message || 'Could not calculate shipping for this address.');
      } finally {
        if (id === latest.current) setLoading(false);
      }
    },
    [cart?.is_buy_now, cart?.buy_now_product_id, cart?.buy_now_variant_id, cart?.buy_now_qty]
  );

  return {
    rateId,
    amount,
    tax,
    method,
    estimate,
    loading,
    error,
    calculate,
  };
}
