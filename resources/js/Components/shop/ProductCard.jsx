import { formatPrice } from '@/utils/format';
import { useCart } from '@/hooks/CartContext';
import { Link } from '@inertiajs/react';
import { Check, Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import { useState } from 'react';

export const ProductCard = ({
    product,
    onQuickView,
    onAddToCart,
    isWishlisted,
    onToggleWishlist,
}) => {
    const [added, setAdded] = useState(false);
    const { addToCart } = useCart();

    const defaultVariant =
        Array.isArray(product.variants) && product.variants.length > 0
            ? product.variants.find((v) => v.is_active) ?? product.variants[0]
            : product.details;
    const stock = Number(
        product?.stock ?? defaultVariant?.stock_quantity ?? defaultVariant?.stock ?? 0,
    );
    const brand =
        product.brand ||
        (typeof product.category === 'object' ? product.category?.name : product.category);
    const price = Number(product.price ?? defaultVariant?.price ?? 0);
    const regularPrice = Number(
        product.regular_price ?? defaultVariant?.regular_price ?? 0,
    );
    const isSale =
        Boolean(product.is_sale) ||
        (price > 0 && regularPrice > price);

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

    const productUrl = `/products/${product.slug}`;

    return (
        <div className="group relative flex flex-col rounded-3xl border border-slate-200/90 bg-white p-4 shadow-sm transition-all duration-300 hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/10 dark:border-slate-800/80 dark:bg-slate-900/60">
            {/* Badges */}
            {(isSale || product.is_new) && (
                <div className="pointer-events-none absolute left-6 top-6 z-10 flex flex-col gap-1.5">
                    {isSale && (
                        <span className="rounded-lg bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold uppercase text-white shadow-md">
                            Sale
                        </span>
                    )}
                    {product.is_new && !isSale && (
                        <span className="rounded-lg bg-indigo-600 px-2 py-0.5 text-[10px] font-extrabold uppercase text-white shadow-md">
                            New
                        </span>
                    )}
                </div>
            )}

            {/* Wishlist Button */}
            {onToggleWishlist && (
                <button
                    onClick={() => onToggleWishlist(product)}
                    className="absolute right-6 top-6 z-10 rounded-xl border border-slate-200 bg-white/85 p-2 text-slate-500 shadow-sm backdrop-blur-md transition hover:text-pink-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300"
                    aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                >
                    <Heart
                        className={`h-4 w-4 ${isWishlisted ? 'fill-pink-500 text-pink-500' : ''}`}
                    />
                </button>
            )}

            {/* Product Image Container - Clickable */}
            <Link
                href={productUrl}
                className="relative mb-4 block aspect-square w-full overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-950"
            >
                <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                        e.currentTarget.src =
                            'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=400&auto=format&fit=crop';
                    }}
                />

                {/* Quick View Button on Hover */}
                {onQuickView && (
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            onQuickView(product);
                        }}
                        className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white/90 py-2 text-xs font-semibold text-slate-800 opacity-0 shadow-md backdrop-blur-md transition-all group-hover:opacity-100 dark:border-slate-700 dark:bg-slate-950/80 dark:text-white"
                    >
                        <Eye className="h-3.5 w-3.5" /> Quick View
                    </button>
                )}
            </Link>

            {/* Brand & Name */}
            <div className="mb-2 space-y-1">
                {brand && (
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                        {brand}
                    </span>
                )}
                <Link href={productUrl}>
                    <h3 className="line-clamp-1 text-xs font-bold text-slate-900 transition group-hover:text-indigo-600 dark:text-slate-100 dark:group-hover:text-indigo-300 sm:text-sm">
                        {product.name}
                    </h3>
                </Link>
            </div>

            {/* Rating & Color Swatches */}
            <div className="mb-3 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                        {product.rating ?? 5}
                    </span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500">
                        ({product.reviewsCount ?? 0})
                    </span>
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

            {/* Stock Status */}
            <div className="mb-4">
                {stock > 0 ? (
                    <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />{' '}
                        In Stock ({stock})
                    </span>
                ) : (
                    <span className="text-[10px] font-semibold text-rose-500">
                        Out of Stock
                    </span>
                )}
            </div>

            {/* Footer Price & Cart Button */}
            <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-200 pt-3 dark:border-slate-800/80">
                <div className="flex min-w-0 flex-col leading-tight">
                    <span className="truncate text-sm font-black text-slate-900 dark:text-white sm:text-base">
                        {formatPrice(price)}
                    </span>
                    {isSale && regularPrice > price && (
                        <span className="truncate text-[11px] text-slate-400 line-through">
                            {formatPrice(regularPrice)}
                        </span>
                    )}
                </div>

                <button
                    disabled={stock <= 0}
                    onClick={async () => {
                        try {
                            const handler = onAddToCart || addToCart;
                            await handler(product.id, 1);
                            setAdded(true);
                            setTimeout(() => setAdded(false), 1500);
                        } catch (error) {
                            console.error('Failed to add to cart:', error);
                        }
                    }}
                    className={`flex shrink-0 items-center gap-1.5 rounded-xl p-2.5 transition ${
                        added
                            ? 'bg-emerald-600 text-white'
                            : stock <= 0
                              ? 'cursor-not-allowed bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-600'
                              : 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500'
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
};
