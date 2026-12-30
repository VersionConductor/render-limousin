import React, { useState, useEffect } from 'react';
import { Head, router } from '@inertiajs/react';
import { Loader2, Search } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { useCart } from '@/hooks/CartContext';
import { useWishlist } from '@/hooks/WishlistContext';
import {
  ActiveFilters,
  FilterSidebar,
  Pagination,
  ProductCard,
  ProductListItem,
  QuickViewModal,
  ShopHero,
  ShopToolbar
} from '@/Components/shop';

// stable references
const EMPTY_ARRAY = [];

function ShopAllPage({
  products = EMPTY_ARRAY,
  categories = EMPTY_ARRAY,
  availableColors = EMPTY_ARRAY,
  availableSizes = EMPTY_ARRAY,
  filters = {},
  initialFilters = {},
  priceBounds = { min: 0, max: 2000 }
}) {
  // Merge server-provided filters
  const activeFilters = {
    search: filters.search ?? initialFilters.search ?? '',
    category: filters.category ?? initialFilters.category ?? 'all',
    sort: filters.sort ?? initialFilters.sort ?? 'popular',
    in_stock: Boolean(filters.in_stock ?? filters.inStockOnly ?? initialFilters.in_stock ?? initialFilters.inStockOnly),
    sale: Boolean(filters.sale ?? filters.onSaleOnly ?? initialFilters.sale ?? initialFilters.onSaleOnly),
    min_price: filters.min_price ?? initialFilters.min_price ?? null,
    max_price: filters.max_price ?? initialFilters.max_price ?? null,
    colors: Array.isArray(filters.colors) ? filters.colors : (Array.isArray(initialFilters.colors) ? initialFilters.colors : EMPTY_ARRAY),
    sizes: Array.isArray(filters.sizes) ? filters.sizes : (Array.isArray(initialFilters.sizes) ? initialFilters.sizes : EMPTY_ARRAY),
  };

  const [viewMode, setViewMode] = useState('grid-4'); // 'grid-4', 'grid-3', 'list'
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const { wishlist, toggleWishlist: handleToggleWishlist } = useWishlist();
  const [isNavigating, setIsNavigating] = useState(false);

  const { addToCart: handleAddToCart } = useCart();

  // Extract products array and pagination metadata directly from the server response
  const productList = Array.isArray(products) ? products : (products?.data || []);
  const isPaginated = !Array.isArray(products) && products?.total !== undefined;
  const totalItems = isPaginated ? (products.total || 0) : productList.length;
  const currentPage = isPaginated ? (products.current_page || 1) : 1;
  const totalPages = isPaginated ? (products.last_page || 1) : 1;
  const itemsPerPage = isPaginated ? (products.per_page || 12) : 12;

  // Track Inertia navigation state for loading feedback
  useEffect(() => {
    const unbindStart = router.on('start', () => setIsNavigating(true));
    const unbindFinish = router.on('finish', () => setIsNavigating(false));
    return () => {
      unbindStart();
      unbindFinish();
    };
  }, []);

  // Send query updates to the Laravel server via Inertia
  const applyFilters = (updatedFilters = {}, targetPage = 1) => {
    const merged = { ...activeFilters, ...updatedFilters };
    const params = {};

    if (merged.search && String(merged.search).trim()) {
      params.search = String(merged.search).trim();
    }

    if (merged.category && merged.category !== 'all') {
      params.category = merged.category;
    }

    if (merged.sort && merged.sort !== 'popular') {
      params.sort = merged.sort;
    }

    if (merged.in_stock) {
      params.in_stock = 1;
    }

    if (merged.sale) {
      params.sale = 1;
    }

    if (merged.min_price !== null && merged.min_price !== undefined && merged.min_price !== '') {
      params.min_price = merged.min_price;
    }

    if (merged.max_price !== null && merged.max_price !== undefined && merged.max_price !== '') {
      params.max_price = merged.max_price;
    }

    if (Array.isArray(merged.colors) && merged.colors.length > 0) {
      params.colors = merged.colors.join(',');
    }

    if (Array.isArray(merged.sizes) && merged.sizes.length > 0) {
      params.sizes = merged.sizes.join(',');
    }

    if (targetPage && targetPage > 1) {
      params.page = targetPage;
    }

    const shopUrl = typeof route === 'function' ? route('lument.shop') : '/shopall';
    router.get(shopUrl, params, {
      preserveState: true,
      preserveScroll: true,
      replace: true,
    });
  };

  const handleFilterChange = (changes) => {
    applyFilters(changes, 1);
  };

  const handleSortChange = (newSort) => {
    applyFilters({ sort: newSort }, 1);
  };

  const handleSearchChange = (term) => {
    applyFilters({ search: term }, 1);
  };

  const handleClearSearch = () => {
    applyFilters({ search: '' }, 1);
  };

  const handlePageChange = (newPage) => {
    applyFilters({}, newPage);
  };

  const handleResetFilters = () => {
    const shopUrl = typeof route === 'function' ? route('lument.shop') : '/shopall';
    router.get(shopUrl, {}, {
      preserveState: true,
      preserveScroll: true,
      replace: true,
    });
  };

  const handleRemoveFilter = (filterKey) => {
    if (filterKey === 'search') {
      applyFilters({ search: '' }, 1);
    } else if (filterKey === 'category') {
      applyFilters({ category: 'all' }, 1);
    } else if (filterKey === 'price') {
      applyFilters({ min_price: null, max_price: null }, 1);
    } else if (filterKey === 'min_price') {
      applyFilters({ min_price: null }, 1);
    } else if (filterKey === 'max_price') {
      applyFilters({ max_price: null }, 1);
    } else if (filterKey === 'in_stock') {
      applyFilters({ in_stock: false }, 1);
    } else if (filterKey === 'sale') {
      applyFilters({ sale: false }, 1);
    } else if (filterKey.startsWith('color:')) {
      const value = filterKey.slice('color:'.length);
      applyFilters({ colors: activeFilters.colors.filter((c) => c !== value) }, 1);
    } else if (filterKey.startsWith('size:')) {
      const value = filterKey.slice('size:'.length);
      applyFilters({ sizes: activeFilters.sizes.filter((s) => s !== value) }, 1);
    }
  };

  // Grid styling mapper
  const gridClasses = {
    'grid-4': 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6',
    'grid-3': 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6',
    'list': 'flex flex-col gap-4'
  };

  return (
    <AppLayout wishlist={wishlist}>
      <Head title="Shop" />
      <div className="min-h-screen bg-[#FFFFFF] dark:bg-[#0E1427] text-slate-900 dark:text-slate-100 py-8 px-4 sm:px-6 lg:px-8 selection:bg-indigo-500 selection:text-white transition-colors duration-200">
        <div className="max-w-7xl mx-auto">
          {/* 1. Page Hero Banner */}
          {/* <ShopHero totalItems={totalItems} /> */}

          {/* Main Content Layout Container */}
          <div className="flex flex-col lg:flex-row gap-8">
            {/* 2. Filter Sidebar */}
            <FilterSidebar
              filters={activeFilters}
              categories={categories}
              availableColors={availableColors}
              availableSizes={availableSizes}
              priceBounds={priceBounds}
              totalResults={totalItems}
              onFilterChange={handleFilterChange}
              onResetFilters={handleResetFilters}
              isMobileOpen={isMobileFiltersOpen}
              setIsMobileOpen={setIsMobileFiltersOpen}
            />

            {/* Right Product Grid Area */}
            <main className="flex-1 min-w-0 relative">
              {/* 3. Shop Toolbar */}
              <ShopToolbar
                searchQuery={activeFilters.search}
                onSearchChange={handleSearchChange}
                onClearSearch={handleClearSearch}
                sortBy={activeFilters.sort}
                onSortChange={handleSortChange}
                viewMode={viewMode}
                setViewMode={setViewMode}
                totalResults={totalItems}
                onOpenMobileFilters={() => setIsMobileFiltersOpen(true)}
                onResetFilters={handleResetFilters}
              />

              {/* 4. Active Filter Chips */}
              <ActiveFilters
                filters={activeFilters}
                categories={categories}
                onRemoveFilter={handleRemoveFilter}
                onClearAll={handleResetFilters}
              />

              {/* 5. Products Listing (Render directly from server) */}
              <div className="relative">
                {isNavigating && (
                  <div className="absolute inset-0 bg-white/60 dark:bg-[#0E1427]/60 backdrop-blur-xs z-20 flex items-center justify-center rounded-3xl min-h-[300px]">
                    <div className="flex flex-col items-center gap-3">
                      <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                      <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">Updating catalog...</p>
                    </div>
                  </div>
                )}

                {productList.length > 0 ? (
                  <div className={gridClasses[viewMode]}>
                    {productList.map(product => {
                      const isWishlisted = wishlist.some(w => w.id === product.id);
                      const itemProps = {
                        product,
                        onQuickView: setQuickViewProduct,
                        addToCart: handleAddToCart,
                        onAddToCart: handleAddToCart,
                        isWishlisted,
                        onToggleWishlist: handleToggleWishlist
                      };

                      return viewMode === 'list' ? (
                        <ProductListItem key={product.id} {...itemProps} />
                      ) : (
                        <ProductCard key={product.id} {...itemProps} />
                      );
                    })}
                  </div>
                ) : (
                  <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center space-y-4 my-6 shadow-sm">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center mx-auto">
                      <Search className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">No products found</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                      {activeFilters.search
                        ? `We couldn't find any products matching "${activeFilters.search}". Try checking for typos or searching a different term.`
                        : "We couldn't find any products matching your active filter criteria. Try adjusting your filters."}
                    </p>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition shadow-lg shadow-indigo-600/20 cursor-pointer"
                    >
                      Reset All Filters
                    </button>
                  </div>
                )}
              </div>

              {/* 6. Server Pagination */}
              {totalItems > 0 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={totalItems}
                  itemsPerPage={itemsPerPage}
                  onPageChange={handlePageChange}
                />
              )}
            </main>
          </div>
        </div>

        {/* 7. Quick View Modal */}
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          addToCart={handleAddToCart}
        />
      </div>
    </AppLayout>
  );
}

export default ShopAllPage;
