import { ChevronDown, RotateCcw, Sliders, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import PriceRangeSlider from '../PriceRangeSlider';

const EMPTY_ARRAY = [];

/** Reusable collapsible filter group with accessible aria-expanded state. */
function FilterGroup({ id, title, badgeCount = 0, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-t border-slate-200 pt-4 dark:border-slate-800/80 first:border-t-0 first:pt-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={id}
        className="flex w-full items-center justify-between rounded-lg py-1 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <span className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200">
          {title}
          {badgeCount > 0 && (
            <span className="rounded-full bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
              {badgeCount}
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div id={id} className="mt-3">
          {children}
        </div>
      )}
    </div>
  );
}

export const FilterSidebar = ({
  filters = {},
  categories = EMPTY_ARRAY,
  availableColors = EMPTY_ARRAY,
  availableSizes = EMPTY_ARRAY,
  priceBounds = { min: 0, max: 2000 },
  totalResults = 0,
  onFilterChange,
  onResetFilters,
  isMobileOpen = false,
  setIsMobileOpen,
}) => {
  const currentCategory = filters.category || 'all';
  const isInStock = Boolean(filters.in_stock);
  const isOnSale = Boolean(filters.sale);
  const selectedColors = Array.isArray(filters.colors) ? filters.colors : EMPTY_ARRAY;
  const selectedSizes = Array.isArray(filters.sizes) ? filters.sizes : EMPTY_ARRAY;

  const hasPriceFilter = filters.min_price != null || filters.max_price != null;
  const activeCount =
    (currentCategory !== 'all' ? 1 : 0) +
    (hasPriceFilter ? 1 : 0) +
    (isInStock ? 1 : 0) +
    (isOnSale ? 1 : 0) +
    selectedColors.length +
    selectedSizes.length;

  // Lock page scroll & allow Escape to close when mobile drawer is open
  useEffect(() => {
    if (!isMobileOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsMobileOpen?.(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isMobileOpen, setIsMobileOpen]);

  const toggleMultiValue = (key, currentList, value) => {
    const next = currentList.includes(value)
      ? currentList.filter((item) => item !== value)
      : [...currentList, value];
    onFilterChange?.({ [key]: next });
  };

  const totalCatalogCount = categories.reduce(
    (acc, c) => acc + Number(c.count ?? c.products_count ?? 0),
    0
  );

  const filterBody = (
    <div className="space-y-5 text-slate-700 dark:text-slate-200">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
            Filters
          </h2>
          {activeCount > 0 && (
            <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
              {activeCount}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onResetFilters}
          disabled={activeCount === 0}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-400 dark:hover:text-indigo-400"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" /> Clear All
        </button>
      </div>

      {/* Category Group */}
      <FilterGroup id="filter-categories" title="Category" badgeCount={currentCategory !== 'all' ? 1 : 0}>
        <div className="custom-scrollbar max-h-60 space-y-1 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => onFilterChange?.({ category: 'all' })}
            aria-pressed={currentCategory === 'all'}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              currentCategory === 'all'
                ? 'border border-indigo-500/40 bg-indigo-50 font-bold text-indigo-700 dark:bg-indigo-600/20 dark:text-indigo-300'
                : 'border border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200'
            }`}
          >
            <span>All Categories</span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              {totalCatalogCount}
            </span>
          </button>

          {categories.map((cat) => {
            const catKey = cat.slug || cat.name;
            const isSelected =
              String(currentCategory).toLowerCase() === String(cat.slug ?? '').toLowerCase() ||
              String(currentCategory).toLowerCase() === String(cat.name ?? '').toLowerCase() ||
              String(currentCategory) === String(cat.id);

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onFilterChange?.({ category: catKey })}
                aria-pressed={isSelected}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  isSelected
                    ? 'border border-indigo-500/40 bg-indigo-50 font-bold text-indigo-700 dark:bg-indigo-600/20 dark:text-indigo-300'
                    : 'border border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200'
                }`}
              >
                <span className="truncate pr-2">{cat.name}</span>
                <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  {cat.count ?? cat.products_count ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </FilterGroup>

      {/* Price Range Group */}
      <FilterGroup id="filter-price" title="Price Range" badgeCount={hasPriceFilter ? 1 : 0}>
        <PriceRangeSlider
          minPrice={filters.min_price}
          maxPrice={filters.max_price}
          minLimit={priceBounds.min}
          maxLimit={priceBounds.max}
          onApply={(range) => onFilterChange?.(range)}
          onReset={() => onFilterChange?.({ min_price: null, max_price: null })}
        />
      </FilterGroup>

      {/* Optional Colors Group — hidden completely if catalog has no assigned colors */}
      {availableColors.length > 0 && (
        <FilterGroup id="filter-colors" title="Color" badgeCount={selectedColors.length} defaultOpen={selectedColors.length > 0}>
          <div className="flex flex-wrap gap-2">
            {availableColors.map((color) => {
              const active = selectedColors.includes(color.name);
              return (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => toggleMultiValue('colors', selectedColors, color.name)}
                  aria-pressed={active}
                  title={`${color.name} (${color.products_count ?? 0})`}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    active
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-600/20 dark:text-indigo-200'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-[#0E1427] dark:text-slate-300'
                  }`}
                >
                  {color.hex_code && (
                    <span
                      className="h-3 w-3 shrink-0 rounded-full border border-slate-300 dark:border-slate-600"
                      style={{ backgroundColor: color.hex_code }}
                      aria-hidden="true"
                    />
                  )}
                  <span>{color.name}</span>
                </button>
              );
            })}
          </div>
        </FilterGroup>
      )}

      {/* Optional Sizes Group — hidden completely if catalog has no assigned sizes */}
      {availableSizes.length > 0 && (
        <FilterGroup id="filter-sizes" title="Size" badgeCount={selectedSizes.length} defaultOpen={selectedSizes.length > 0}>
          <div className="flex flex-wrap gap-2">
            {availableSizes.map((size) => {
              const active = selectedSizes.includes(size.name);
              return (
                <button
                  key={size.id}
                  type="button"
                  onClick={() => toggleMultiValue('sizes', selectedSizes, size.name)}
                  aria-pressed={active}
                  className={`rounded-xl border px-3 py-1.5 text-[11px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    active
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-600/20 dark:text-indigo-200'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-[#0E1427] dark:text-slate-300'
                  }`}
                >
                  {size.name}
                </button>
              );
            })}
          </div>
        </FilterGroup>
      )}

      {/* Availability Group */}
      <FilterGroup id="filter-availability" title="Availability" badgeCount={(isInStock ? 1 : 0) + (isOnSale ? 1 : 0)}>
        <div className="space-y-2.5">
          <label htmlFor="filter-in-stock" className="flex cursor-pointer items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>In Stock Only</span>
            <input
              id="filter-in-stock"
              type="checkbox"
              checked={isInStock}
              onChange={(e) => onFilterChange?.({ in_stock: e.target.checked })}
              className="h-4 w-4 cursor-pointer rounded border-slate-300 bg-white text-indigo-600 focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-[#0E1427]"
            />
          </label>

          <label htmlFor="filter-on-sale" className="flex cursor-pointer items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>On Sale Deals</span>
            <input
              id="filter-on-sale"
              type="checkbox"
              checked={isOnSale}
              onChange={(e) => onFilterChange?.({ sale: e.target.checked })}
              className="h-4 w-4 cursor-pointer rounded border-slate-300 bg-white text-indigo-600 focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-[#0E1427]"
            />
          </label>
        </div>
      </FilterGroup>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        aria-label="Product filters"
        className="hidden h-fit w-64 shrink-0 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-[#131B35] lg:sticky lg:top-24 lg:block"
      >
        {filterBody}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Product filters"
        >
          {/* Click-outside backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setIsMobileOpen?.(false)}
            aria-hidden="true"
          />

          <div className="relative z-10 flex h-full w-full max-w-xs flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#131B35]">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Filter Products
              </span>
              <button
                type="button"
                onClick={() => setIsMobileOpen?.(false)}
                aria-label="Close filters"
                className="rounded-xl bg-slate-100 p-2 text-slate-600 transition hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">{filterBody}</div>

            {/* Sticky Mobile Action Footer */}
            <div className="flex items-center gap-2 border-t border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#131B35]">
              <button
                type="button"
                onClick={onResetFilters}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setIsMobileOpen?.(false)}
                className="flex-1 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-500"
              >
                Show {totalResults} Results
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
