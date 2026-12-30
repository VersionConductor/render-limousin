import { formatPrice } from '@/utils/format';
import { useCart } from '@/hooks/CartContext';
import { useWishlist } from '@/hooks/WishlistContext';
import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, router } from '@inertiajs/react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Heart,
  Minus,
  Package,
  Plus,
  Shield,
  ShoppingBag,
  Star,
  Tag,
  Truck,
  Zap,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';

export default function ProductDetailPage({ product, related = [] }) {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [buyingNow, setBuyingNow] = useState(false);
  const [activeTab, setActiveTab] = useState('description'); // 'description' | 'specs'

  const stock = product.details?.stock ?? product.stock ?? 0;
  const brand = product.brand || product.details?.brand;
  const description = product.description || product.details?.description;
  const isSale = Number(product.regular_price) > Number(product.price);
  const discount = isSale
    ? Math.round(((Number(product.regular_price) - Number(product.price)) / Number(product.regular_price)) * 100)
    : 0;

  // Colors & Sizes from product pivot relationships (no fake hardcoded defaults)
  const availableColors = Array.isArray(product.colors)
    ? product.colors
        .filter(Boolean)
        .map((c) => (typeof c === 'string' ? { name: c, hex_code: null } : { id: c.id, name: c.name, hex_code: c.hex_code }))
    : [];

  const availableSizes = Array.isArray(product.sizes)
    ? product.sizes
        .filter(Boolean)
        .map((s) => (typeof s === 'string' ? s : s.name))
    : [];

  const [selectedColor, setSelectedColor] = useState(availableColors[0]?.name || null);
  const [selectedSize, setSelectedSize] = useState(availableSizes[0] || null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Variant-aware gallery: color-linked images first, then generic, then primary product.image
  const activeGallery = useMemo(() => {
    const imgs = Array.isArray(product.images) ? product.images : [];
    const selectedObj = availableColors.find((c) => c.name === selectedColor);
    const colorMatched = selectedObj?.id ? imgs.filter((i) => i.color_id === selectedObj.id) : [];
    if (colorMatched.length > 0) return colorMatched.map((i) => i.url || i.path);
    const generic = imgs.filter((i) => !i.color_id).map((i) => i.url || i.path);
    return generic.length > 0 ? generic : [product.image];
  }, [product.images, product.image, availableColors, selectedColor]);

  useEffect(() => {
    setActiveImageIndex(0);
  }, [selectedColor]);

  const displayedImage = activeGallery[activeImageIndex] || product.image;

  const isFav = isWishlisted(product.id);

  const handleAddToCart = async () => {
    try {
      await addToCart(product.id, qty, {
        color: selectedColor,
        size: selectedSize,
      });
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (err) {
      console.error('Failed to add to cart:', err);
    }
  };

  const handleBuyNow = () => {
    if (stock <= 0 || buyingNow) return;
    const params = new URLSearchParams({
      buy_now: '1',
      product_id: String(product.id),
      qty: String(qty),
      ...(selectedColor ? { color: selectedColor } : {}),
      ...(selectedSize ? { size: selectedSize } : {}),
    });
    router.visit(`/checkout?${params.toString()}`);
  };

  return (
    <AppLayout>
      <Head title={product.name} />

      <div className="min-h-screen bg-[#FFFFFF] text-slate-900 dark:bg-[#0E1427] dark:text-slate-100 selection:bg-indigo-500 selection:text-white transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-slate-500 mb-8">
            <Link href="/" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/shopall" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">Shop</Link>
            {product.category && (
              <>
                <ChevronRight className="w-3 h-3" />
                <span className="text-slate-500 dark:text-slate-400">{product.category.name}</span>
              </>
            )}
            <ChevronRight className="w-3 h-3" />
            <span className="text-slate-900 dark:text-white font-medium line-clamp-1">{product.name}</span>
          </nav>

          {/* Main Product Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 mb-16">

            {/* Left – Product Image & Variant Gallery */}
            <div className="space-y-4">
              <div className="relative aspect-square rounded-3xl overflow-hidden bg-slate-100 dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 shadow-sm">
                <img
                  src={displayedImage}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop';
                  }}
                />
                {/* Badges overlay */}
                <div className="absolute top-5 left-5 flex flex-col gap-2">
                  {isSale && (
                    <span className="bg-rose-600 text-white font-extrabold text-xs px-3 py-1 rounded-xl shadow-lg uppercase">
                      -{discount}% OFF
                    </span>
                  )}
                  {stock <= 0 && (
                    <span className="bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold text-xs px-3 py-1 rounded-xl uppercase">
                      Sold Out
                    </span>
                  )}
                </div>
              </div>

              {activeGallery.length > 1 && (
                <div className="grid grid-cols-5 gap-2.5">
                  {activeGallery.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={`aspect-square overflow-hidden rounded-xl border transition ${
                        activeImageIndex === idx
                          ? 'border-indigo-500 ring-2 ring-indigo-500/30'
                          : 'border-slate-200 dark:border-slate-800 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img src={imgUrl} alt={`${product.name} view ${idx + 1}`} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right – Product Info */}
            <div className="flex flex-col gap-6">
              {/* Brand & Category */}
              <div className="flex items-center gap-3 flex-wrap">
                {brand && (
                  <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 px-3 py-1 rounded-lg">
                    {brand}
                  </span>
                )}
                {product.category && (
                  <span className="text-xs text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 px-3 py-1 rounded-lg">
                    {product.category.name}
                  </span>
                )}
                {product.sku && (
                  <span className="text-xs text-slate-500 font-mono">SKU: {product.sku}</span>
                )}
              </div>

              {/* Product Name */}
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white leading-tight">
                {product.name}
              </h1>

              {/* Rating Row */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${star <= Math.round(product.rating ?? 5) ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-700 fill-slate-300 dark:fill-slate-700'}`}
                    />
                  ))}
                </div>
                <span className="text-sm font-bold text-slate-900 dark:text-white">{product.rating ?? '5.0'}</span>
                <span className="text-xs text-slate-500">({product.reviewsCount ?? 0} reviews)</span>
                {stock > 0 && (
                  <span className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold ml-auto">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    In Stock ({stock})
                  </span>
                )}
                {stock <= 0 && (
                  <span className="text-xs text-rose-500 dark:text-rose-400 font-semibold ml-auto">Out of Stock</span>
                )}
              </div>

              {/* Price Block */}
              <div className="flex items-baseline gap-4 py-4 border-y border-slate-200 dark:border-slate-800">
                <span className="text-4xl font-black text-slate-900 dark:text-white">{formatPrice(product.price)}</span>
                {isSale && (
                  <span className="text-xl text-slate-400 dark:text-slate-500 line-through">{formatPrice(product.regular_price)}</span>
                )}
                {isSale && (
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-400/10 border border-emerald-200 dark:border-emerald-400/20 px-2.5 py-1 rounded-lg">
                    Save {formatPrice(Number(product.regular_price) - Number(product.price))}
                  </span>
                )}
              </div>

              {/* Short Description */}
              {description && (
                description.includes('<') && description.includes('>') ? (
                  <div
                    className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3 prose dark:prose-invert prose-sm"
                    dangerouslySetInnerHTML={{ __html: description }}
                  />
                ) : (
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                    {description}
                  </p>
                )
              )}

              {/* Color Selector */}
              {availableColors.length > 0 && (
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-700 dark:text-slate-300">
                      Color: <span className="text-indigo-600 dark:text-indigo-400 font-semibold">{selectedColor}</span>
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {availableColors.map((col) => {
                      const isSelected = selectedColor === col.name;
                      return (
                        <button
                          key={col.id ?? col.name}
                          type="button"
                          onClick={() => setSelectedColor(col.name)}
                          aria-pressed={isSelected}
                          aria-label={`Select color ${col.name}`}
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-200 ${
                            isSelected
                              ? 'bg-indigo-50 dark:bg-indigo-600/20 border-indigo-500 text-indigo-700 dark:text-white ring-1 ring-indigo-500/40 shadow-sm'
                              : 'bg-white dark:bg-[#131B35] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700'
                          }`}
                        >
                          {col.hex_code && (
                            <span
                              className="h-4 w-4 rounded-full border border-slate-300 dark:border-slate-600 shadow-inner shrink-0"
                              style={{ backgroundColor: col.hex_code }}
                              aria-hidden="true"
                            />
                          )}
                          <span>{col.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Size Selector */}
              {availableSizes.length > 0 && (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-700 dark:text-slate-300">Size: <span className="text-indigo-600 dark:text-indigo-400 font-semibold">{selectedSize}</span></span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {availableSizes.map((sz) => {
                      const isSelected = selectedSize === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSelectedSize(sz)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-200 ${
                            isSelected
                              ? 'bg-indigo-50 dark:bg-indigo-600/20 border-indigo-500 text-indigo-700 dark:text-white shadow-sm'
                              : 'bg-white dark:bg-[#131B35] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700'
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quantity + Add to Cart + Wishlist */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                {/* Quantity Selector */}
                <div className="flex items-center gap-0 bg-slate-100 dark:bg-[#131B35] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                  <button
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                    className="px-4 py-3.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white disabled:opacity-40 transition"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-5 py-3.5 text-slate-900 dark:text-white font-bold text-sm min-w-[3rem] text-center border-x border-slate-200 dark:border-slate-800">
                    {qty}
                  </span>
                  <button
                    onClick={() => setQty(q => Math.min(stock, q + 1))}
                    disabled={qty >= stock || stock <= 0}
                    className="px-4 py-3.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white disabled:opacity-40 transition"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Add to Cart */}
                <button
                  disabled={stock <= 0}
                  onClick={handleAddToCart}
                  className={`flex-1 py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2.5 transition shadow-lg ${
                    added
                      ? 'bg-emerald-600 text-white shadow-emerald-600/20'
                      : stock <= 0
                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20'
                  }`}
                >
                  {added ? (
                    <>
                      <Check className="w-5 h-5" />
                      <span>Added to Bag!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-5 h-5" />
                      <span>{stock <= 0 ? 'Out of Stock' : 'Add to Bag'}</span>
                    </>
                  )}
                </button>

                {/* Wishlist Button */}
                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  aria-label="Add to Wishlist"
                  className={`p-3.5 rounded-2xl border transition ${
                    isFav
                      ? 'bg-pink-500/15 border-pink-500/50 text-pink-500'
                      : 'bg-white dark:bg-[#131B35] border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-pink-500 hover:border-pink-500/30'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${isFav ? 'fill-pink-500 text-pink-500' : ''}`} />
                </button>
              </div>

              {/* Buy Now Button */}
              <div>
                <button
                  type="button"
                  disabled={stock <= 0 || buyingNow}
                  onClick={handleBuyNow}
                  className={`w-full py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition shadow-xl ${
                    stock <= 0
                      ? 'bg-slate-200 dark:bg-slate-800/80 text-slate-400 dark:text-slate-600 cursor-not-allowed border border-slate-300 dark:border-slate-800'
                      : 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-400 hover:via-orange-400 hover:to-rose-400 text-white shadow-orange-500/20'
                  }`}
                >
                  <Zap className={`w-4 h-4 ${buyingNow ? 'animate-bounce' : ''}`} />
                  <span>{buyingNow ? 'Processing...' : stock <= 0 ? 'Item Currently Unavailable' : 'Buy Now'}</span>
                </button>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 shadow-sm text-center">
                  <Truck className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <span className="text-[11px] text-slate-600 dark:text-slate-400 font-medium leading-tight">Free Shipping</span>
                </div>
                <div className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 shadow-sm text-center">
                  <Shield className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-[11px] text-slate-600 dark:text-slate-400 font-medium leading-tight">Secure Payment</span>
                </div>
                <div className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 shadow-sm text-center">
                  <Package className="w-5 h-5 text-amber-500 dark:text-amber-400" />
                  <span className="text-[11px] text-slate-600 dark:text-slate-400 font-medium leading-tight">Easy Returns</span>
                </div>
              </div>
            </div>
          </div>

          {/* Description / Specs Tabs */}
          <div className="mb-16">
            {/* Tab Header */}
            <div className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-800 mb-6">
              {['description', 'specs'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-5 py-2.5 text-xs font-bold capitalize transition relative ${
                    activeTab === tab
                      ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-500 -mb-px'
                      : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  {tab === 'description' ? 'Description' : 'Specifications'}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 shadow-sm rounded-3xl p-6 sm:p-8">
              {activeTab === 'description' ? (
                <div className="prose dark:prose-invert prose-sm max-w-none text-slate-700 dark:text-slate-300">
                  {description ? (
                    description.includes('<') && description.includes('>') ? (
                      <div dangerouslySetInnerHTML={{ __html: description }} />
                    ) : (
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">{description}</p>
                    )
                  ) : (
                    <p className="text-slate-500 italic text-sm">No description available for this product.</p>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { label: 'SKU', value: product.sku },
                    { label: 'Brand', value: brand },
                    { label: 'Category', value: product.category?.name },
                    { label: 'Stock', value: stock > 0 ? `${stock} units` : 'Out of Stock' },
                    { label: 'Price', value: formatPrice(product.price) },
                    { label: 'Status', value: product.is_active ? 'Active' : 'Inactive' },
                  ].filter(item => item.value).map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between py-2.5 border-b border-slate-200 dark:border-slate-800/60 last:border-0">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{item.label}</span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{item.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Related Products */}
          {related.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white">Related Products</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">More from {product.category?.name ?? 'this category'}</p>
                </div>
                <Link
                  href="/shopall"
                  className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-semibold flex items-center gap-1 transition"
                >
                  View All <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {related.slice(0, 4).map((rel) => {
                  const relStock = rel.details?.stock ?? rel.stock ?? 0;
                  const relBrand = rel.brand || rel.details?.brand;
                  const relIsSale = Number(rel.regular_price) > Number(rel.price);

                  return (
                    <Link
                      key={rel.id}
                      href={`/products/${rel.slug}`}
                      className="group bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 hover:border-indigo-500/50 shadow-sm rounded-3xl p-4 transition-all duration-300 flex flex-col hover:shadow-xl hover:shadow-indigo-500/5"
                    >
                      <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-950 mb-3">
                        <img
                          src={rel.image}
                          alt={rel.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          onError={(e) => {
                            e.currentTarget.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=400&auto=format&fit=crop';
                          }}
                        />
                        {relIsSale && (
                          <span className="absolute top-2.5 left-2.5 bg-rose-600 text-white font-extrabold text-[9px] px-1.5 py-0.5 rounded-md uppercase">
                            Sale
                          </span>
                        )}
                      </div>
                      {relBrand && (
                        <span className="text-[10px] font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">{relBrand}</span>
                      )}
                      <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition mt-1">
                        {rel.name}
                      </h3>
                      <div className="mt-auto pt-2 flex items-center justify-between">
                        <span className="font-black text-slate-900 dark:text-white text-sm">{formatPrice(rel.price)}</span>
                        {relStock > 0 ? (
                          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">In Stock</span>
                        ) : (
                          <span className="text-[10px] text-rose-500 dark:text-rose-400 font-semibold">Sold Out</span>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Back to shop */}
          <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
            <Link
              href="/shopall"
              className="inline-flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Shop
            </Link>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
