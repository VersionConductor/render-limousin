import { useCart } from '@/hooks/CartContext';
import { useWishlist } from '@/hooks/WishlistContext';
import { FALLBACK_IMAGE, formatPrice } from '@/utils/format';
import { Link } from '@inertiajs/react';
import { Check, Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import { useState } from 'react';

export default function ProductCard({ product, onQuickView }) {
    const [added, setAdded] = useState(false);
    const { toggleWishlist, isWishlisted } = useWishlist();
    const { addToCart } = useCart();

    const isItemWishlisted = isWishlisted(product.id);
    const productUrl = product.slug ? `/products/${product.slug}` : '/shopall';

    const categoryLabel =
        typeof product.category === 'object'
            ? product.category?.name
            : product.category;
    const defaultVariant =
        Array.isArray(product.variants) && product.variants.length > 0
            ? product.variants.find((v) => v.is_active) ?? product.variants[0]
            : product.details;
    const price = Number(product.price ?? defaultVariant?.price ?? 0);
    const regularPrice = Number(
        product.regular_price ?? defaultVariant?.regular_price ?? 0,
    );
    const isSale =
        Boolean(product.is_sale) ||
        (regularPrice > 0 && price > 0 && price < regularPrice);
    const stock = Number(
        product.stock ?? defaultVariant?.stock_quantity ?? defaultVariant?.stock ?? 0,
    );
    const inStock = stock > 0;
    const colors = Array.isArray(product.colors)
        ? product.colors
        : Array.isArray(product.variants)
          ? product.variants
                .map((v) => v.color)
                .filter(Boolean)
                .filter(
                    (col, idx, arr) =>
                        arr.findIndex((c) => c.id === col.id) === idx,
                )
          : [];

    const handleAddToCart = async () => {
        if (!inStock) return;
        try {
            await addToCart(product.id, 1);
            setAdded(true);
            setTimeout(() => setAdded(false), 1500);
        } catch (error) {
            console.error('Failed to add to cart:', error);
        }
    };

    return (
        <div className="group flex min-w-0 flex-col rounded-3xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-300 hover:border-indigo-500/50 hover:shadow-2xl hover:shadow-indigo-500/10 dark:border-white/10 dark:bg-[#151d38]">
            {/* Image box */}
            <div className="relative mb-4 aspect-square w-full overflow-hidden rounded-2xl bg-slate-100 dark:bg-[#0E1427]">
                <Link href={productUrl} className="block h-full w-full">
                    <img
                        src={product.image || FALLBACK_IMAGE}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        onError={(e) => {
                            e.currentTarget.src = FALLBACK_IMAGE;
                        }}
                    />
                </Link>

                {/* Status Badges */}
                <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
                    {isSale && (
                        <span className="rounded-lg bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white shadow-md">
                            Sale
                        </span>
                    )}
                    {product.is_new && !isSale && (
                        <span className="rounded-lg bg-indigo-600 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white shadow-md">
                            New
                        </span>
                    )}
                </div>

                {/* Wishlist toggle */}
                <button
                    onClick={() => toggleWishlist(product)}
                    className="absolute right-3 top-3 rounded-xl border border-slate-200 bg-white/80 p-2 text-slate-500 shadow-sm backdrop-blur-md transition hover:text-pink-500 dark:border-white/10 dark:bg-[#0E1427]/90 dark:text-slate-300"
                    aria-label={
                        isItemWishlisted
                            ? 'Remove from wishlist'
                            : 'Add to wishlist'
                    }
                >
                    <Heart
                        className={`h-4 w-4 transition-transform group-hover:scale-110 ${
                            isItemWishlisted
                                ? 'fill-pink-500 text-pink-500'
                                : ''
                        }`}
                    />
                </button>

                {/* Quick view hover button */}
                {onQuickView && (
                    <button
                        onClick={() => onQuickView(product)}
                        className="absolute bottom-3 left-3 right-3 flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white/90 py-2 text-xs font-semibold text-slate-800 opacity-0 shadow-lg backdrop-blur-md transition-all group-hover:opacity-100 dark:border-white/10 dark:bg-[#0E1427]/90 dark:text-white"
                    >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Quick Preview</span>
                    </button>
                )}
            </div>

            {/* Info */}
            <div className="mb-2 space-y-1">
                <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        {categoryLabel || product.brand || 'Featured'}
                    </span>
                    <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            inStock
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                                : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300'
                        }`}
                    >
                        {inStock ? `In Stock (${stock})` : 'Out of Stock'}
                    </span>
                </div>
                <Link
                    href={productUrl}
                    className="line-clamp-1 block text-sm font-bold text-slate-900 transition group-hover:text-indigo-600 dark:text-slate-100 dark:group-hover:text-indigo-300"
                >
                    {product.name}
                </Link>
            </div>

            {/* Rating & Color Swatches */}
            <div className="mb-4 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                        {product.rating ?? 5}
                    </span>
                    <span>({product.reviews ?? product.reviewsCount ?? 0})</span>
                </div>
                {colors.length > 0 && (
                    <div
                        className="flex items-center gap-1"
                        aria-label="Available colors"
                    >
                        {colors.slice(0, 4).map((col) => (
                            <span
                                key={col.id ?? col.name ?? col}
                                title={typeof col === 'string' ? col : col.name}
                                className="h-3 w-3 rounded-full border border-slate-300 dark:border-slate-600"
                                style={{
                                    backgroundColor:
                                        typeof col === 'string'
                                            ? col
                                            : col.hex_code,
                                }}
                            />
                        ))}
                        {colors.length > 4 && (
                            <span className="text-[10px] font-semibold text-slate-400">
                                +{colors.length - 4}
                            </span>
                        )}
                    </div>
                )}
            </div>

            {/* Price & add to cart */}
            <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-200 pt-3 dark:border-white/10">
                <div className="flex min-w-0 flex-col leading-tight">
                    <span className="truncate text-sm font-black text-slate-900 dark:text-white sm:text-base">
                        {formatPrice(price)}
                    </span>
                    {isSale && regularPrice > price && (
                        <span className="truncate text-[11px] text-slate-500 line-through dark:text-slate-400">
                            {formatPrice(regularPrice)}
                        </span>
                    )}
                </div>

                <button
                    disabled={!inStock}
                    onClick={handleAddToCart}
                    className={`shrink-0 rounded-xl p-2.5 shadow-sm transition-colors ${
                        added
                            ? 'bg-emerald-600 text-white'
                            : !inStock
                              ? 'cursor-not-allowed bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-600'
                              : 'bg-slate-100 text-slate-700 hover:bg-indigo-600 hover:text-white dark:bg-slate-800 dark:text-slate-200'
                    }`}
                    aria-label="Add to cart"
                >
                    {added ? (
                        <Check className="h-4 w-4" />
                    ) : (
                        <ShoppingBag className="h-4 w-4" />
                    )}
                </button>
            </div>
        </div>
    );
}
