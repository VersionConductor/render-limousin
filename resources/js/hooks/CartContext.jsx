
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";

import { apiRequest } from "../services/api";
import { toast } from "../utils/sweetalert";

export const CartContext = createContext(null);

export function CartContextProvider({ children }) {
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isCartOpen, setIsCartOpen] = useState(false);

    // Normalize Laravel's cart relation so the UI always uses cart.items.
    const normalizeCart = useCallback((data) => {
        const cartData = data?.cart ?? data;
        const items = cartData?.items ?? cartData?.cart_items ?? cartData?.cartItems ?? data?.items ?? [];

        return {
            ...(cartData ?? {}),
            items,
            cart_items_count: data?.cart_items_count ?? cartData?.cart_items_count ?? items.length,
            cartQuantity: data?.cartQuantity ?? items.reduce(
                (total, item) => total + Number(item.quantity || 0),
                0
            ),
        };
    }, []);

    // Fetch the current cart.
    const refreshCart = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const data = await apiRequest("/cart/items", {
                method: "GET",
            });


            const normalizedCart = normalizeCart(data);
            setCart(normalizedCart);

            return normalizedCart;
        } catch (err) {
            setError(err.message || "Failed to load cart.");
            throw err;
        } finally {
            setLoading(false);
        }
    }, [normalizeCart]);

    useEffect(() => {
        refreshCart().catch(() => {
            // Error is already stored in context.
        });
    }, [refreshCart]);

    // Handle add, update, and remove actions.
    const performCartAction = useCallback(
        async (action, successMsg = null, shouldOpenCart = true) => {
            setIsCartOpen(false);
            setError(null);

            try {
                const data = await action();

                // Some APIs return the updated cart; others return only
                // a success message. Refresh if no cart is included.
                if (data?.cart) {
                    setCart(normalizeCart(data));
                } else {
                    await refreshCart();
                }

                if (shouldOpenCart) {
                    setIsCartOpen(true);
                }

                const msg = successMsg || data?.message || "Cart updated successfully.";
                toast.success(msg);

                return data;
            } catch (err) {
                const errMsg = err.message || "Cart operation failed.";
                setError(errMsg);
                setIsCartOpen(false);
                toast.error(errMsg);
                throw err;
            }
        },
        [normalizeCart, refreshCart]
    );

    // Add a product.
    const addToCart = useCallback(
        (productId, quantity = 1, options = {}) => {
            if (!productId) {
                return Promise.reject(new Error("Product ID is required."));
            }

            if (!Number.isInteger(Number(quantity)) ||
                Number(quantity) < 1) {
                return Promise.reject(
                    new Error("Quantity must be at least 1.")
                );
            }

            return performCartAction(() =>
                apiRequest("/cart/items", {
                    method: "POST",
                    headers: {
                        "X-Requested-With": "XMLHttpRequest",
                    },
                    body: JSON.stringify({
                        product_id: Number(productId),
                        quantity: Number(quantity),
                        color: options.color || null,
                        size: options.size || null,
                    }),
                }),
                options.message || "Product added to cart!",
                options.openCart ?? true
            );
        },
        [performCartAction]
    );

    // Update quantity.
    const updateQuantity = useCallback(
        (itemId, quantity) => {
            if (!Number.isInteger(Number(quantity)) ||
                Number(quantity) < 1) {
                return Promise.reject(
                    new Error("Quantity must be at least 1.")
                );
            }

            return performCartAction(() =>
                apiRequest(`/cart/items/${itemId}`, {
                    method: "PATCH",
                    body: JSON.stringify({
                        quantity: Number(quantity),
                    }),
                }),
                "Cart quantity updated.",
                false
            );
        },
        [performCartAction]
    );

    // Remove a cart item.
    const removeFromCart = useCallback(
        (itemId) =>
            performCartAction(() =>
                apiRequest(`/cart/items/${itemId}`, {
                    method: "DELETE",
                }),
                "Item removed from cart.",
                false
            ),
        [performCartAction]
    );

    // Clear entire cart.
    const clearCart = useCallback(
        () =>
            performCartAction(() =>
                apiRequest("/cart/items/clear", {
                    method: "DELETE",
                }),
                "Cart cleared successfully.",
                false
            ),
        [performCartAction]
    );

    // Reset local cart state immediately (e.g. after order placement)
    const resetCart = useCallback(() => {
        setCart({
            items: [],
            cart_items_count: 0,
            cartQuantity: 0,
            subtotal: 0,
            total: 0,
        });
    }, []);

    const cartItems = cart?.items ?? [];

    const cartCount = cartItems.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
    );

    const cartTotal = cartItems.reduce(
        (total, item) =>
            total +
            Number(item.variant.price || 0) * Number(item.quantity || 0),
        0
    );

    const value = useMemo(
        () => ({
            cart,
            cartItems,
            cartCount,
            cartTotal,
            loading,
            error,
            refreshCart,
            resetCart,
            addToCart,
            updateQuantity,
            removeFromCart,
            clearCart,
            isCartOpen,
            setIsCartOpen,
        }),
        [
            cart,
            cartItems,
            cartCount,
            cartTotal,
            loading,
            error,
            refreshCart,
            resetCart,
            addToCart,
            updateQuantity,
            removeFromCart,
            clearCart,
            isCartOpen,
            setIsCartOpen,
        ]
    );

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);

    if (context === null) {
        throw new Error(
            "useCart must be used within a CartContextProvider"
        );
    }

    return context;
}