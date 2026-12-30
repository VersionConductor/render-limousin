import React, { useMemo, useState } from 'react';
import CatalogTabs from '@/Components/Home/CatalogTabs';
import ProductCard from '@/Components/Product/ProductCard';
import { isRecent, resolveImage } from '@/utils/format';

const EMPTY_ARRAY = [];

const TABS = [
    { id: 'all', label: 'All Items' },
    { id: 'trending', label: '🔥 Trending' },
    { id: 'new', label: '✨ New Arrivals' },
    { id: 'sale', label: '🏷️ Best Value' },
];

const EMPTY_MESSAGES = {
    trending: 'No trending products right now.',
    new: 'No new arrivals right now.',
    sale: 'No discounted products right now.',
    all: 'No products available yet.',
};

export default function CatalogSection({ products = EMPTY_ARRAY, trendings = EMPTY_ARRAY, onQuickView }) {
    const [activeTab, setActiveTab] = useState('all');

    // Products that are trending because the dedicated trending list says so
    const trendingIds = useMemo(
        () => new Set((Array.isArray(trendings) ? trendings : []).filter(Boolean).map((t) => t.id)),
        [trendings]
    );

    // Normalise the raw backend products once
    const catalogProducts = useMemo(() => {
        return products.map((product) => {
            const price = Number(product.price || 0);
            const regular = Number(product.regular_price || product.price || 0);
            return {
                ...product,
                price,
                originalPrice: regular,
                isTrending: Boolean(product.is_trending) || trendingIds.has(product.id),
                isNew: Boolean(product.is_new) || isRecent(product.created_at),
                isSale: Boolean(product.is_sale) || regular > price,
                category: product.category?.name ?? 'Curated',
                categorySlug: product.category?.slug ?? 'all',
                rating: product.rating ?? 4.9,
                reviews: product.reviews ?? 24,
                colors: product.colors ?? EMPTY_ARRAY,
                image: resolveImage(product.image),
                stockLeft: Number(product.details?.stock ?? 15),
            };
        });
    }, [products, trendingIds]);

    const filteredProducts = useMemo(() => {
        return catalogProducts.filter((p) => {
            if (activeTab === 'trending') return p.isTrending;
            if (activeTab === 'new') return p.isNew;
            if (activeTab === 'sale') return p.isSale;
            return true;
        });
    }, [catalogProducts, activeTab]);

    const tabCounts = useMemo(
        () => ({
            all: catalogProducts.length,
            trending: catalogProducts.filter((p) => p.isTrending).length,
            new: catalogProducts.filter((p) => p.isNew).length,
            sale: catalogProducts.filter((p) => p.isSale).length,
        }),
        [catalogProducts]
    );

    return (
        <section className="py-16 sm:py-24 bg-slate-50 dark:bg-[#0B1020] border-t border-slate-200 dark:border-white/10 transition-colors">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header & tabs */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                    <div className="min-w-0">
                        <h2 className="text-3xl font-black text-slate-900 dark:text-white">Explore Catalog</h2>
                        <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">
                            Handpicked premium goods with nationwide warranty and 30-day returns.
                        </p>
                    </div>

                    <CatalogTabs
                        tabs={TABS}
                        activeTab={activeTab}
                        counts={tabCounts}
                        onChange={setActiveTab}
                    />
                </div>

                {/* Empty state for tabs with no products */}
                {filteredProducts.length === 0 && (
                    <div className="rounded-3xl border border-dashed border-slate-300 dark:border-white/10 bg-white/60 dark:bg-[#151d38]/60 py-16 px-6 text-center">
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                            {EMPTY_MESSAGES[activeTab] || EMPTY_MESSAGES.all}
                        </p>
                        {activeTab !== 'all' && (
                            <button
                                onClick={() => setActiveTab('all')}
                                className="mt-4 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition"
                            >
                                Show all items
                            </button>
                        )}
                    </div>
                )}

                {/* Product cards grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {filteredProducts.map((product) => (
                        <ProductCard key={product.id} product={product} onQuickView={onQuickView} />
                    ))}
                </div>
            </div>
        </section>
    );
}
