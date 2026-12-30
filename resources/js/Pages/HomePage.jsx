import React, { useCallback, useState } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import HeroSection from '@/Components/Home/HeroSection';
import CategoryInfiniteScroll from '@/Components/Category/CategoryInfiniteScroll';
import TrendingBento from '@/Components/Home/TrendingBento';
import CatalogSection from '@/Components/Home/CatalogSection';
import TrustStrip from '@/Components/Home/TrustStrip';
import QuickViewModal from '@/Components/Product/QuickViewModal';

const EMPTY_ARRAY = [];

export default function HomePage({
    products = EMPTY_ARRAY,
    categories = EMPTY_ARRAY,
    hero_slides = EMPTY_ARRAY,
    trendingProducts = EMPTY_ARRAY,
}) {
    // The only state the page itself owns: the quick-view modal is opened from the hero AND the catalog.
    const [quickViewProduct, setQuickViewProduct] = useState(null);
    const closeQuickView = useCallback(() => setQuickViewProduct(null), []);

    return (
        <AppLayout>
            <Head title="Home" />
            <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#FFFFFF] text-slate-900 dark:bg-[#0E1427] dark:text-slate-100 transition-colors duration-200">

                <HeroSection
                    heros={hero_slides}
                    onQuickView={(item) => setQuickViewProduct(item)}
                />


                <div className="w-full max-w-full overflow-hidden">
                    <CategoryInfiniteScroll categories={categories} />
                </div>

                <TrendingBento trendings={trendingProducts} />

                <CatalogSection
                    products={products}
                    trendings={trendingProducts}
                    onQuickView={setQuickViewProduct}
                />

                <TrustStrip />

                {quickViewProduct && (
                    <QuickViewModal product={quickViewProduct} onClose={closeQuickView} />
                )}
            </div>
        </AppLayout>
    );
}
