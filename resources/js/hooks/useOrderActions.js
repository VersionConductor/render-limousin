import { getEnumValue } from "@/constants/enums";
import { apiRequest } from "@/services/api";
import { router } from "@inertiajs/react";
import { useState } from "react";

export function useOrderActions() {
    const [orderToCancel, setOrderToCancel] = useState(null);
    const [processingUuid, setProcessingUuid] = useState(null);
    const [actionType, setActionType] = useState(null); // 'cancel' | 'pay'
    const [paymentError, setPaymentError] = useState(null);

    const [stripePaymentData, setStripePaymentData] = useState(null); // { order, clientSecret }

    const confirmCancelOrder = () => {
        if (!orderToCancel?.uuid) return;

        setProcessingUuid(orderToCancel.uuid);
        setActionType("cancel");

        router.post(
            `/orders/${orderToCancel.uuid}/cancel`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => setOrderToCancel(null),
                onFinish: () => {
                    setProcessingUuid(null);
                    setActionType(null);
                },
            }
        );
    };
    const retryPayment = async (order, overrideMethod = null) => {
        if (!order?.uuid) return;

        const method = overrideMethod || getEnumValue(order.payment_method);

        setProcessingUuid(order.uuid);
        setActionType("pay");
        setPaymentError(null);

        try {
            const data = await apiRequest(`/orders/${order.uuid}/pay`, {
                method: "POST",
                body: JSON.stringify({ payment_method: method }),
            });

            if (data.payment_url) {
                window.location.assign(data.payment_url);
                return;
            }

            if (data.client_secret) {
                setStripePaymentData({
                    order,
                    clientSecret: data.client_secret,
                });
            } else {
                router.reload({ preserveScroll: true });
            }
        } catch (err) {
            setPaymentError(err.message || "We could not start the payment.");
        } finally {
            setProcessingUuid(null);
            setActionType(null);
        }
    };

    return {
        orderToCancel,
        setOrderToCancel,
        confirmCancelOrder,
        retryPayment,
        processingUuid,
        actionType,
        setPaymentError,
        paymentError,
        setStripePaymentData,
        stripePaymentData
    };
}
