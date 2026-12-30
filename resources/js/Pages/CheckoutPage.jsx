import AddressSection from '@/Components/Checkout/AddressSection';
import CheckoutHeader from '@/Components/Checkout/CheckoutHeader';
import CurrencySelector from '@/Components/Checkout/CurrencySelector';
import EditAddressModal from '@/Components/Checkout/EditAddressModal';
import ErrorBanner from '@/Components/Checkout/ErrorBanner';
import OrderSummary from '@/Components/Checkout/OrderSummary';
import PaymentSection from '@/Components/Checkout/PaymentSection';
import PlaceOrderButton from '@/Components/Checkout/PlaceOrderButton';
import StripeProvider from '@/Components/Checkout/StripeProvider';
import { theme } from '@/Components/Checkout/theme';
import useAddresses from '@/hooks/useAddresses';
import useShipping from '@/hooks/useShipping';
import AppLayout from '@/Layouts/AppLayout';
import { getCountries } from '@/utils/countries';
import { filterPaymentOptions } from '@/utils/paymentMeta';
import { Head } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';

export default function CheckoutPage({
  cart = {},
  shipping: initialShipping = null,
  addresses: initialAddresses = [],
  defaultAddressId = null,
  countries: providedCountries = [],
  stripeKey = null,
  currency: initialCurrency = 'USD',
  currencies = [],
  user = {},
  paymentOptions = [],
}) {
  const [customerName, setCustomerName] = useState(user.name || '');
  const [errorMessage, setErrorMessage] = useState(null);
  const [selectedCurrency, setSelectedCurrency] = useState(initialCurrency || 'USD');

  const countries = useMemo(() => getCountries(providedCountries), [providedCountries]);
  const lists = useMemo(() => ({ countries }), [countries]);

  const book = useAddresses({
    initial: initialAddresses,
    defaultId: defaultAddressId,
    onError: setErrorMessage,
  });

  const shipping = useShipping({ initial: initialShipping, cart });

  // Recalculate shipping whenever the destination country changes
  useEffect(() => {
    if (book.isAdding) {
      if (!book.draft.country) return;
      shipping.calculate({
        country: book.draft.country,
      });
    } else if (book.selectedId) {
      shipping.calculate({ address_id: book.selectedId });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book.shippingKey]);

  const visiblePaymentOptions = useMemo(
    () => filterPaymentOptions(paymentOptions, { country: book.country, stripeKey }),
    [paymentOptions, book.country, stripeKey]
  );

  const [paymentMethod, setPaymentMethod] = useState(() => {
    const hasStripe = visiblePaymentOptions.some((o) => o.value === 'stripe');
    return hasStripe ? 'stripe' : visiblePaymentOptions[0]?.value ?? 'cod';
  });

  // Ensure selected payment method stays valid if destination country changes
  useEffect(() => {
    if (!visiblePaymentOptions.some((o) => o.value === paymentMethod)) {
      setPaymentMethod(visiblePaymentOptions[0]?.value ?? '');
    }
  }, [visiblePaymentOptions, paymentMethod]);

  const subtotal = Number(cart.subtotal || 0);
  const total = Number((subtotal + Number(shipping.amount || 0)).toFixed(2));

  const currencyMeta = useMemo(
    () => currencies.find((c) => c.code === selectedCurrency) ?? { code: selectedCurrency, rate: 1, zero_decimal: false },
    [currencies, selectedCurrency]
  );

  const chargeAmount = useMemo(() => {
    const raw = total * Number(currencyMeta.rate || 1);
    return currencyMeta.zero_decimal ? Math.round(raw) : Number(raw.toFixed(2));
  }, [total, currencyMeta]);

  const hasStripeProvider = Boolean(stripeKey);

  const preparePayload = () => {
    const addressPayload = book.getOrderAddress();
    if (!customerName.trim()) {
      throw new Error('Please enter the recipient full name.');
    }

    return {
      payment_method: paymentMethod,
      currency: selectedCurrency,
      customer_name: customerName.trim(),
      shipping_rate_id: shipping.rateId,
      ...addressPayload,
      buy_now: Boolean(cart?.is_buy_now),
      product_id: cart?.buy_now_product_id ?? null,
      qty: cart?.buy_now_qty ?? 1,
      color: cart?.buy_now_color ?? null,
      size: cart?.buy_now_size ?? null,
    };
  };

  return (
    <AppLayout>
      <Head title="Checkout" />

      <div className={theme.page}>
        <div className="mx-auto max-w-7xl">
          <CheckoutHeader isBuyNow={Boolean(cart?.is_buy_now)} />

          <ErrorBanner message={errorMessage} onDismiss={() => setErrorMessage(null)} />

          <StripeProvider stripeKey={stripeKey} amount={chargeAmount} currency={selectedCurrency}>
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              {/* Left Column: Customer, Address, Shipping & Payment */}
              <div className="space-y-6 lg:col-span-7">
                <AddressSection book={book} lists={lists} />

                <PaymentSection
                  options={visiblePaymentOptions}
                  value={paymentMethod}
                  onChange={setPaymentMethod}
                  customer={{ name: customerName, email: user.email }}
                  stripeKey={stripeKey}
                  hasStripeProvider={hasStripeProvider}
                />

                {paymentMethod === 'stripe' && currencies.length > 1 && (
                  <CurrencySelector
                    value={selectedCurrency}
                    currencies={currencies}
                    onChange={setSelectedCurrency}
                  />
                )}
              </div>

              {/* Right Column: Sticky Order Summary & CTA */}
              <div className="lg:col-span-5">
                <OrderSummary
                  items={cart.items || []}
                  currency="USD"
                  chargeCurrency={paymentMethod === 'stripe' ? selectedCurrency : null}
                  chargeAmount={paymentMethod === 'stripe' ? chargeAmount : null}
                  subtotal={subtotal}
                  shippingAmount={shipping.amount}
                  shippingMethod={shipping.method}
                  shippingLoading={shipping.loading}
                  shippingError={shipping.error}
                  total={total}
                  shippingEstimate={shipping.estimate}
                >
                  <PlaceOrderButton
                    hasStripeProvider={hasStripeProvider}
                    method={paymentMethod}
                    total={total}
                    chargeAmount={chargeAmount}
                    currency={selectedCurrency}
                    billing={{ name: customerName, email: user.email }}
                    prepare={preparePayload}
                    onError={setErrorMessage}
                    disabled={shipping.loading}
                  />
                </OrderSummary>
              </div>
            </div>
          </StripeProvider>
        </div>

        <EditAddressModal
          address={book.editing}
          onChange={book.setEditing}
          onClose={() => book.setEditing(null)}
          onSave={book.saveEdit}
          saving={book.saving}
          lists={lists}
        />
      </div>
    </AppLayout>
  );
}
