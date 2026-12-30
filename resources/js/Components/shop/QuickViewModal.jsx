import { formatPrice } from '@/utils/format';
import { ShoppingBag, Star, X } from "lucide-react";
import React, { useState } from "react";

export const QuickViewModal = ({ product, onClose, addToCart }) => {
  const availableColors = Array.isArray(product?.colors)
    ? product.colors.filter(Boolean).map((c) => (typeof c === "string" ? { name: c, hex_code: c } : c))
    : [];
  const [selectedColor, setSelectedColor] = useState(availableColors[0]?.name ?? null);

  if (!product) return null;

  const brand = product.brand || product.details?.brand;
  const description = product.description || product.details?.description;
  const regularPrice = product.regular_price || product.originalPrice;
  const stock = product.details?.stock ?? product.stock ?? 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-slate-950/80 backdrop-blur-md">
      <div className="bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800 rounded-3xl max-w-3xl w-full p-6 relative overflow-hidden shadow-2xl transition-colors">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="aspect-square rounded-2xl overflow-hidden bg-slate-100 dark:bg-[#0E1427] border border-slate-200 dark:border-slate-800">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600&auto=format&fit=crop';
              }}
            />
          </div>

          <div className="flex flex-col justify-between space-y-4">
            <div>
              {brand && (
                <span className="text-[10px] font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">{brand}</span>
              )}
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">{product.name}</h3>

              <div className="flex items-center gap-2 mt-2">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="text-xs font-bold text-slate-900 dark:text-white">{product.rating ?? 5}</span>
                <span className="text-xs text-slate-500">({product.reviewsCount ?? 0} reviews)</span>
              </div>

              {description && (
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
                  {description.replace(/<[^>]*>?/gm, '')}
                </p>
              )}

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
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
                            active
                              ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200"
                              : "border-slate-200 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:text-slate-300"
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

              <div className="mt-3">
                {stock > 0 ? (
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    In Stock ({stock} available)
                  </span>
                ) : (
                  <span className="text-xs text-rose-500 dark:text-rose-400 font-semibold">Out of Stock</span>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-black text-slate-900 dark:text-white">{formatPrice(product.price)}</span>
                {Number(regularPrice) > Number(product.price) && (
                  <span className="text-sm text-slate-400 dark:text-slate-500 line-through">{formatPrice(regularPrice)}</span>
                )}
              </div>

              <button
                disabled={stock <= 0}
                onClick={async () => {
                  if (addToCart) {
                    await addToCart(product.id, 1, { color: selectedColor });
                  }
                  onClose();
                }}
                className={`w-full py-3.5 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition shadow-lg ${
                  stock <= 0
                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-600 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'
                }`}
              >
                <ShoppingBag className="w-4 h-4" /> Add To Shopping Bag
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
