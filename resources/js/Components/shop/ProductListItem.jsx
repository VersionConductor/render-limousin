import { formatPrice } from '@/utils/format';
import { Link } from "@inertiajs/react";
import { Eye, Heart, ShoppingBag, Star } from "lucide-react";
import React, { useState } from "react";

export const ProductListItem = ({ product, onQuickView, addToCart, isWishlisted, onToggleWishlist }) => {
  const [added, setAdded] = useState(false);

  const brand = product.brand || product.details?.brand;
  const description = product.description || product.details?.description;
  const categoryName = product.category?.name;
  const stock = product.details?.stock ?? product.stock ?? 0;
  
  const isSale =
    Number(product.price) > 0 &&
    Number(product.regular_price) > Number(product.price);

  const productUrl = `/products/${product.slug}`;


  return (
    <div className="bg-white dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-800/80 hover:border-indigo-500/50 rounded-3xl p-4 sm:p-5 transition-all duration-300 flex flex-col sm:flex-row items-center gap-6 group shadow-sm hover:shadow-xl hover:shadow-indigo-500/10">
      {/* Image */}
      <Link href={productUrl} className="w-full sm:w-48 aspect-square rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-950 shrink-0 relative block">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          onError={(e) => {
            e.currentTarget.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=400&auto=format&fit=crop';
          }}
        />
        {isSale && (
          <span className="absolute top-3 left-3 bg-rose-600 text-white font-extrabold text-[10px] px-2 py-0.5 rounded-lg shadow-md uppercase">
            SALE
          </span>
        )}
      </Link>

      {/* Content */}
      <div className="flex-1 space-y-2 text-center sm:text-left">
        <div className="flex items-center justify-center sm:justify-start gap-2">
          {brand && (
            <>
              <span className="text-[10px] font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">{brand}</span>
              {categoryName && <span className="text-slate-400 dark:text-slate-600">•</span>}
            </>
          )}
          {categoryName && (
            <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase">{categoryName}</span>
          )}
        </div>

        <Link href={productUrl}>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition">
            {product.name}
          </h3>
        </Link>

        {description && (
          <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {description.replace(/<[^>]*>?/gm, '')}
          </p>
        )}

        <div className="flex items-center justify-center sm:justify-start gap-3 pt-1">
          <div className="flex items-center gap-1 text-xs text-amber-500">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="font-bold text-slate-800 dark:text-white">{product?.rating ?? 5}</span>
            <span className="text-slate-400 dark:text-slate-500">({product?.reviewsCount ?? 0} reviews)</span>
          </div>

          <span className="text-slate-300 dark:text-slate-700">|</span>

          {stock > 0 ? (
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">In Stock ({stock})</span>
          ) : (
            <span className="text-xs text-rose-500 font-medium">Out of Stock</span>
          )}
        </div>
      </div>

      {/* Price & Action Box */}
      <div className="sm:border-l border-slate-200 dark:border-slate-800 sm:pl-6 flex flex-col items-center sm:items-end justify-center gap-3 w-full sm:w-auto shrink-0">
        <div className="flex flex-col items-center sm:items-end leading-tight gap-0.5">
          <span className="whitespace-nowrap text-xl sm:text-2xl font-black text-slate-900 dark:text-white">{formatPrice(product.price)}</span>
          {isSale && (
            <span className="whitespace-nowrap text-xs text-slate-400 line-through">{formatPrice(product.regular_price)}</span>
          )}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {onToggleWishlist && (
            <button
              onClick={() => onToggleWishlist(product)}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-pink-500 transition shadow-sm"
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-pink-500 text-pink-500' : ''}`} />
            </button>
          )}

          <button
            onClick={() => onQuickView(product)}
            className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white transition shadow-sm"
          >
            <Eye className="w-4 h-4" />
          </button>

          <button
            disabled={stock <= 0}
            onClick={async () => {
              if (addToCart) {
                try {
                  await addToCart(product.id, 1);
                  setAdded(true);
                  setTimeout(() => setAdded(false), 1500);
                } catch (e) {
                  console.error('Failed to add to cart:', e);
                }
              }
            }}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs shadow-lg transition flex items-center gap-2 ${
              added
                ? 'bg-emerald-600 text-white'
                : stock <= 0
                ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{added ? 'Added' : 'Add'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};