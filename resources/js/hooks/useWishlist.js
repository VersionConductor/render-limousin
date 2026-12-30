
import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../services/api";

export default function useWishlist() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshWishlist = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await apiRequest("/wishlist");
      setWishlist(data.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  const addToWishlist = async (productId) => {
    const data = await apiRequest("/wishlist/items", {
      method: "POST",
      body: JSON.stringify({ product_id: productId }),
    });

    setWishlist(data.items);
    return data;
  };

  const removeFromWishlist = async (productId) => {
    const data = await apiRequest(
      `/wishlist/items/${productId}`,
      { method: "DELETE" }
    );

    setWishlist(data.items);
    return data;
  };

  const isWishlisted = (productId) =>
    wishlist.some(
      (item) => Number(item.product_id) === Number(productId)
    );

  const toggleWishlist = async (productId) => {
    if (isWishlisted(productId)) {
      return removeFromWishlist(productId);
    }

    return addToWishlist(productId);
  };

  return {
    wishlist,
    loading,
    error,
    refreshWishlist,
    addToWishlist,
    removeFromWishlist,
    isWishlisted,
    toggleWishlist,
  };
}