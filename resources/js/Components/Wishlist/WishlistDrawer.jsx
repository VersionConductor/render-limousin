import React, { useEffect } from 'react';
import { useWishlist } from '@/hooks/WishlistContext';
import { formatPrice } from '@/utils/format';
import { useCart } from '@/hooks/CartContext';
import { Link } from '@inertiajs/react';
import { Heart, ShoppingBag, Trash2, X, ArrowRight, Sparkles } from 'lucide-react';
import { toast } from '@/utils/sweetalert';

export default function WishlistDrawer({ isOpen, onClose }) {
    const { wishlist, removeFromWishlist, clearWishlist } = useWishlist();
    const { addToCart } = useCart();

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && isOpen) {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const handleAddToCart = async (product) => {
        try {
            await addToCart(product.id, 1);
            toast.success(`"${product.name}" added to shopping cart!`);
        } catch (err) {
            console.error('Failed to add wishlist item to cart:', err);
        }
    };

    const handleMoveAllToCart = async () => {
        if (wishlist.length === 0) return;
        try {
            for (const item of wishlist) {
                await addToCart(item.id, 1);
            }
            toast.success('All wishlisted items added to cart!');
        } catch (err) {
            console.error('Failed to move all to cart:', err);
        }
    };

    return (
        <div className="fixed inset-0 z-50 overflow-hidden">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity animate-in fade-in duration-300"
                onClick={onClose}
                aria-hidden="true"
            />

            <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
                <div className="w-screen max-w-md bg-white dark:bg-[#0E1427] text-slate-900 dark:text-slate-100 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col transition-colors">
                    {/* Header */}
                    <div className="p-5 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between bg-white/90 dark:bg-[#131B35]/90 backdrop-blur-md">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-500 flex items-center justify-center">
                                <Heart className="w-5 h-5 fill-pink-500" />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                    Saved Wishlist
                                    {wishlist.length > 0 && (
                                        <span className="text-[11px] font-semibold bg-pink-500/10 dark:bg-pink-500/20 text-pink-600 dark:text-pink-400 border border-pink-500/30 px-2 py-0.5 rounded-full">
                                            {wishlist.length} {wishlist.length === 1 ? 'item' : 'items'}
                                        </span>
                                    )}
                                </h2>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Products you've saved for later</p>
                            </div>
                        </div>

                        <button
                            onClick={onClose}
                            className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                            aria-label="Close Wishlist"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar">
                        {wishlist.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                                <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 flex items-center justify-center text-slate-400 dark:text-slate-500">
                                    <Heart className="w-8 h-8 text-slate-400 dark:text-slate-600" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-base font-bold text-slate-900 dark:text-white">Your wishlist is empty</h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                                        Save your favorite products by tapping the heart icon on any product card.
                                    </p>
                                </div>
                                <Link
                                    href="/shopall"
                                    onClick={onClose}
                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all"
                                >
                                    <ShoppingBag className="w-4 h-4" />
                                    <span>Explore Catalog</span>
                                </Link>
                            </div>
                        ) : (
                            wishlist.map((item) => {
                                const imgSrc = item.image?.startsWith('http')
                                    ? item.image
                                    : item.image
                                    ? `/storage/${item.image}`
                                    : 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=200&auto=format&fit=crop';
                                const itemPrice = Number(item.price || 0);
                                const itemOldPrice = Number(item.regular_price || item.originalPrice || 0);

                                return (
                                    <div
                                        key={item.id}
                                        className="flex items-center gap-4 p-3.5 rounded-2xl bg-slate-50 dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/90 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm transition group"
                                    >
                                        <Link
                                            href={item.slug ? `/products/${item.slug}` : '/shopall'}
                                            onClick={onClose}
                                            className="w-20 h-20 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-950 shrink-0 border border-slate-200 dark:border-slate-800 relative block"
                                        >
                                            <img
                                                src={imgSrc}
                                                alt={item.name}
                                                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                                onError={(e) => {
                                                    e.currentTarget.src =
                                                        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=200&auto=format&fit=crop';
                                                }}
                                            />
                                        </Link>

                                        <div className="flex-1 min-w-0">
                                            {item.category && (
                                                <span className="text-[10px] uppercase font-bold text-indigo-600 dark:text-indigo-400 tracking-wider block truncate">
                                                    {typeof item.category === 'object' ? item.category.name : item.category}
                                                </span>
                                            )}
                                            <Link
                                                href={item.slug ? `/products/${item.slug}` : '/shopall'}
                                                onClick={onClose}
                                                className="text-xs font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-300 transition line-clamp-1"
                                            >
                                                {item.name}
                                            </Link>

                                            <div className="flex flex-wrap items-baseline gap-2 mt-1">
                                                <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                                                    {formatPrice(itemPrice)}
                                                </span>
                                                {itemOldPrice > itemPrice && (
                                                    <span className="text-[11px] text-slate-400 dark:text-slate-500 line-through">
                                                        {formatPrice(itemOldPrice)}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-2 mt-2.5">
                                                <button
                                                    onClick={() => handleAddToCart(item)}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold shadow-md shadow-indigo-600/20 transition"
                                                >
                                                    <ShoppingBag className="w-3.5 h-3.5" />
                                                    <span>Add to Cart</span>
                                                </button>

                                                <button
                                                    onClick={() => removeFromWishlist(item.id)}
                                                    className="p-1.5 rounded-lg text-slate-400 hover:text-pink-600 dark:hover:text-pink-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
                                                    title="Remove from wishlist"
                                                    aria-label="Remove item"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* Footer Actions */}
                    {wishlist.length > 0 && (
                        <div className="p-5 border-t border-slate-200 dark:border-slate-800/80 bg-white/90 dark:bg-[#131B35]/90 backdrop-blur-md space-y-3">
                            <button
                                onClick={handleMoveAllToCart}
                                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:opacity-95 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xl shadow-indigo-600/25 transition"
                            >
                                <Sparkles className="w-4 h-4" />
                                <span>Move All Items to Cart</span>
                            </button>

                            <div className="flex items-center justify-between text-xs pt-1">
                                <button
                                    onClick={clearWishlist}
                                    className="text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition"
                                >
                                    Clear all wishlist
                                </button>
                                <Link
                                    href="/shopall"
                                    onClick={onClose}
                                    className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-semibold flex items-center gap-1"
                                >
                                    <span>Continue Shopping</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
