import { useCart } from '@/hooks/CartContext';
import { formatPrice } from '@/utils/format';
import { confirmDialog } from '@/utils/sweetalert';
import { router } from '@inertiajs/react';
import {
    ArrowRight,
    Loader2,
    Lock,
    ShoppingBag,
    Trash2,
    X,
} from 'lucide-react';
import React, { useState } from 'react';

export default function CartDrawer({ isOpen, onClose }) {
    const {
        cart,
        cartItems,
        cartCount,
        cartTotal: subTotal,
        updateQuantity,
        removeFromCart,
        clearCart,
    } = useCart();

    const [busyItemId, setBusyItemId] = useState(null);
    const [isClearing, setIsClearing] = useState(false);
    const shipingFee = Number(cart?.shipingFee ?? 0);
    const total = subTotal + Number(shipingFee);

    if (!isOpen) return null;

    const handleUpdate = async (itemId, nextQty) => {
        if (busyItemId) return;
        setBusyItemId(itemId);
        try {
            if (nextQty <= 0) {
                await removeFromCart(itemId);
            } else {
                await updateQuantity(itemId, nextQty);
            }
        } catch (error) {
            console.error('Failed to update cart quantity:', error);
        } finally {
            setBusyItemId(null);
        }
    };

    const handleRemove = async (itemId) => {
        if (busyItemId) return;
        setBusyItemId(itemId);
        try {
            await removeFromCart(itemId);
        } catch (error) {
            console.error('Failed to remove cart item:', error);
        } finally {
            setBusyItemId(null);
        }
    };

    const handleClear = async () => {
        if (isClearing) return;
        const confirmed = await confirmDialog({
            title: 'Clear Shopping Cart?',
            text: 'All items will be removed from your cart.',
            confirmButtonText: 'Yes, Clear All',
            icon: 'warning',
        });
        if (!confirmed) return;

        setIsClearing(true);
        try {
            await clearCart();
        } catch (error) {
            console.error('Failed to clear cart:', error);
        } finally {
            setIsClearing(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/75 backdrop-blur-sm transition-opacity">
            {/* Click-away backdrop */}
            <div
                className="absolute inset-0"
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Slide-over panel */}
            <div className="relative z-10 w-full max-w-md bg-white dark:bg-[#0E1427] border-l border-slate-200 dark:border-slate-800 h-full p-6 flex flex-col justify-between shadow-2xl transition-colors">
                {/* Header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-600/20 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                            <ShoppingBag className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-900 dark:text-white text-base">Your Cart</h3>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                {cartCount} {cartCount === 1 ? 'item' : 'items'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {cartItems.length > 0 && (
                            <button
                                onClick={handleClear}
                                disabled={isClearing}
                                className="text-xs text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition disabled:opacity-50"
                                title="Empty all items from cart"
                            >
                                {isClearing ? 'Clearing...' : 'Clear All'}
                            </button>
                        )}
                        <button
                            onClick={onClose}
                            className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                            aria-label="Close cart"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Cart Items List */}
                <div className="flex-1 overflow-y-auto py-4 space-y-3 pr-1">
                    {cartItems.length === 0 ? (
                        <div className="text-center py-20 text-slate-500 space-y-4">
                            <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-[#131B35] border border-slate-200 dark:border-slate-800 mx-auto flex items-center justify-center text-slate-400 dark:text-slate-600">
                                <ShoppingBag className="w-8 h-8" />
                            </div>
                            <div className="space-y-1">
                                <p className="text-base font-semibold text-slate-900 dark:text-slate-300">Your cart is empty</p>
                                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                                    Explore our premium collections and add your favorite items.
                                </p>
                            </div>
                            <button
                                onClick={onClose}
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-indigo-600/30"
                            >
                                <span>Continue Shopping</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    ) : (
                        cartItems.map((item) => {
                            const isBusy = busyItemId === item.id;
                            const imageSrc = item.product?.image?.startsWith('http')
                                ? item.product.image
                                : `/storage/${item.product?.image ?? ''}`;

                            return (
                                <div
                                    key={item.id}
                                    className="flex items-center gap-3.5 bg-slate-50 dark:bg-[#131B35] p-3 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition shadow-sm"
                                >
                                    <img
                                        src={imageSrc}
                                        alt={item.product?.name ?? 'Product'}
                                        className="w-16 h-16 rounded-xl object-cover bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shrink-0"
                                        onError={(e) => {
                                            e.currentTarget.src =
                                                'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=200&auto=format&fit=crop';
                                        }}
                                    />
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-bold text-xs text-slate-900 dark:text-white truncate">
                                            {item.product?.name ?? 'Item'}
                                        </h4>
                                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                                            <p className="text-xs text-indigo-600 dark:text-indigo-400 font-extrabold">
                                                {formatPrice(item.variant?.price || 0)}
                                            </p>
                                            {item.variant.color && (
                                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30">
                                                    {item.variant?.color.name}
                                                </span>
                                            )}
                                            {item.variant.size && (
                                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                                    {item.variant?.size.name}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2 mt-2">
                                            <button
                                                disabled={isBusy}
                                                onClick={() => handleUpdate(item.id, item.quantity - 1)}
                                                className="w-6 h-6 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center justify-center border border-slate-200 dark:border-slate-700 transition disabled:opacity-50"
                                                aria-label="Decrease quantity"
                                            >
                                                -
                                            </button>
                                            <span className="text-xs font-bold text-slate-900 dark:text-white min-w-5 text-center">
                                                {isBusy ? (
                                                    <Loader2 className="w-3 h-3 animate-spin mx-auto text-indigo-600 dark:text-indigo-400" />
                                                ) : (
                                                    item.quantity
                                                )}
                                            </span>
                                            <button
                                                disabled={isBusy}
                                                onClick={() => handleUpdate(item.id, item.quantity + 1)}
                                                className="w-6 h-6 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center justify-center border border-slate-200 dark:border-slate-700 transition disabled:opacity-50"
                                                aria-label="Increase quantity"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                    <button
                                        disabled={isBusy}
                                        onClick={() => handleRemove(item.id)}
                                        className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-800/80 transition disabled:opacity-50"
                                        title="Remove item"
                                        aria-label="Remove item"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Footer Summary */}
                {cartItems.length > 0 && (
                    <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                            <span>Quantity</span>
                            <span className="text-slate-900 dark:text-white font-bold">{cart?.cartQuantity}</span>
                        </div>
                        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                            <span>Subtotal</span>
                            <span className="text-slate-900 dark:text-white font-bold">{formatPrice(subTotal)}</span>
                        </div>
                        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                            <span>Shipping</span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-bold">{formatPrice(shipingFee)}</span>
                        </div>
                        <div className="flex justify-between text-sm text-slate-900 dark:text-white font-black pt-2 border-t border-slate-200 dark:border-slate-800/80">
                            <span>Total</span>
                            <span className="text-indigo-600 dark:text-indigo-400 text-base font-extrabold">
                                {formatPrice(total)}
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={() => {
                                onClose();
                                router.visit(typeof route === 'function' ? route('checkout') : '/checkout');
                            }}
                            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:scale-[1.01] active:scale-[0.99] transition flex items-center justify-center gap-2 cursor-pointer"
                        >
                            <Lock className="w-3.5 h-3.5" />
                            <span>Proceed To Checkout</span>
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
