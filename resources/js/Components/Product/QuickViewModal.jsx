import React, { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import { Heart, ShoppingBag, Star, X } from 'lucide-react';
import { useCart } from '@/hooks/CartContext';
import { useWishlist } from '@/hooks/WishlistContext';
import { formatPrice, resolveImage, toPlainText } from '@/utils/format';

const FALLBACK_COPY =
    'High-precision engineered hardware built with aerospace materials, custom firmware optimizations, and 2-year warranty coverage.';

export default function QuickViewModal({ product, onClose }) {
    const { toggleWishlist, isWishlisted } = useWishlist();
    const { addToCart } = useCart();
    const [quantity, setQuantity] = useState(1);

    const availableColors = Array.isArray(product.colors)
        ? product.colors
              .filter(Boolean)
              .map((c) => (typeof c === 'string' ? { name: c, hex_code: c } : c))
        : [];
    const [selectedColor, setSelectedColor] = useState(availableColors[0]?.name ?? null);

    // Close on Escape
    useEffect(() => {
        const onKeyDown = (event) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [onClose]);

    const handleAddToCart = async () => {
        try {
            await addToCart(product.id, quantity, { color: selectedColor });
            setQuantity(1);
            onClose();
        } catch (error) {
            console.error('Failed to add to cart:', error);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
        >
            <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
            <div className="relative z-10 bg-white dark:bg-[#151d38] border border-slate-200 dark:border-white/10 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl animate-in zoom-in-95 duration-200">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition"
                    aria-label="Close modal"
                >
                    <X className="w-5 h-5" />
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="aspect-square rounded-2xl overflow-hidden bg-slate-100 dark:bg-[#0E1427]">
                        <img
                            src={resolveImage(product.image)}
                            alt={product.name}
                            className="w-full h-full object-cover"
                        />
                    </div>

                    <div className="flex flex-col justify-between space-y-4">
                        <div>
                            <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">
                                {product.category?.name || product.category || 'Product'}
                            </span>
                            <h3 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                                {product.name}
                            </h3>
                            <div className="flex items-center gap-2 mt-2">
                                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                                <span className="text-xs font-bold text-slate-800 dark:text-white">
                                    {product.rating || 4.9}
                                </span>
                                <span className="text-xs text-slate-500 dark:text-slate-400">
                                    ({product.reviews || 24} reviews)
                                </span>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
                                {toPlainText(product.details?.description, 220) || FALLBACK_COPY}
                            </p>

                            {availableColors.length > 0 && (
                                <div className="mt-4 space-y-1.5">
                                    <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                        Color: <span className="text-indigo-600 dark:text-indigo-400">{selectedColor}</span>
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {availableColors.map((col) => {
                                            const active = selectedColor === col.name;
                                            return (
                                                <button
                                                    key={col.id ?? col.name}
                                                    type="button"
                                                    onClick={() => setSelectedColor(col.name)}
                                                    title={col.name}
                                                    aria-label={`Select color ${col.name}`}
                                                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
                                                        active
                                                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200'
                                                            : 'border-slate-200 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:text-slate-300'
                                                    }`}
                                                >
                                                    {col.hex_code && (
                                                        <span
                                                            className="h-3 w-3 rounded-full border border-slate-300 dark:border-slate-600"
                                                            style={{ backgroundColor: col.hex_code }}
                                                        />
                                                    )}
                                                    <span>{col.name}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="space-y-3 pt-2">
                            <div className="text-2xl font-black text-slate-900 dark:text-white">
                                {formatPrice(product.price)}
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={handleAddToCart}
                                    className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-indigo-600/30"
                                >
                                    <ShoppingBag className="w-4 h-4" />
                                    <span>Add To Shopping Bag</span>
                                </button>

                                <button
                                    onClick={() => toggleWishlist(product)}
                                    className="p-3 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-pink-500 transition"
                                    aria-label="Wishlist"
                                >
                                    <Heart
                                        className={`w-4 h-4 ${
                                            isWishlisted(product.id) ? 'fill-pink-500 text-pink-500' : ''
                                        }`}
                                    />
                                </button>
                            </div>

                            {product.slug && (
                                <Link
                                    href={`/products/${product.slug}`}
                                    className="block text-center text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                                >
                                    View Complete Specifications &rarr;
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
