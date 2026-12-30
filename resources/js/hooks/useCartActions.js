import { removeCartItem, toggleWishlist, updateCartItem } from '@/services/cart';
import { toast } from '@/utils/sweetalert';
import { router } from '@inertiajs/react';
import { useState } from 'react';

/** Quantity, remove and wishlist actions for the order summary. Reloads only the `cart` prop afterwards. */
export default function useCartActions({ onError }) {
  const [busyId, setBusyId] = useState(null);

  const reloadCart = () => new Promise((resolve) => router.reload({ only: ['cart'], onFinish: resolve }));

  const fail = (err, fallback) => {
    const message = err.message || fallback;
    onError?.(message);
    toast.error(message);
  };

  const run = async (item, task, fallback) => {
    setBusyId(item.id);
    try {
      await task();
      await reloadCart();
    } catch (err) {
      fail(err, fallback);
    } finally {
      setBusyId(null);
    }
  };

  return {
    busyId,
    setQuantity: (item, quantity) => run(item, () => updateCartItem(item.id, quantity), 'Could not update the quantity.'),
    remove: (item) => run(item, () => removeCartItem(item.id), 'Could not remove the item.'),
    toggleWishlist: async (item) => {
      try {
        await toggleWishlist(item.product?.id);
      } catch (err) {
        fail(err, 'Could not update your wishlist.');
        throw err; // lets the heart revert
      }
    },
  };
}
