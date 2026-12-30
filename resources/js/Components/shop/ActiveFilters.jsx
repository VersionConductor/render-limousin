import React from "react";
import { X } from "lucide-react";
import { router } from "@inertiajs/react";
import { formatPrice } from "@/utils/format";

export const ActiveFilters = ({
  filters = {},
  categories = [],
  onRemoveFilter,
  onClearAll,
  // Backward compatibility:
  setFilters,
  resetFilters,
  onClearSearch
}) => {
  const activeChips = [];

  const searchVal = filters.search?.trim();
  if (searchVal) {
    activeChips.push({ key: 'search', label: `Search: "${searchVal}"` });
  }

  if (filters.category && filters.category !== 'all') {
    const selectedCat = categories.find(
      c => String(c.id) === String(filters.category) ||
           c.slug === filters.category ||
           (c.name && String(filters.category).toLowerCase() === String(c.name).toLowerCase())
    );
    activeChips.push({
      key: 'category',
      label: `Category: ${selectedCat ? selectedCat.name : filters.category}`
    });
  }

  const hasMin = filters.min_price !== null && filters.min_price !== undefined && filters.min_price !== '';
  const hasMax = filters.max_price !== null && filters.max_price !== undefined && filters.max_price !== '';

  if (hasMin && hasMax) {
    activeChips.push({ key: 'price', label: `Price: ${formatPrice(filters.min_price)} – ${formatPrice(filters.max_price)}` });
  } else if (hasMin) {
    activeChips.push({ key: 'min_price', label: `Min: ${formatPrice(filters.min_price)}` });
  } else if (hasMax) {
    activeChips.push({ key: 'max_price', label: `Max: ${formatPrice(filters.max_price)}` });
  }

  if (filters.in_stock || filters.inStockOnly) {
    activeChips.push({ key: 'in_stock', label: 'In Stock' });
  }

  if (filters.sale || filters.onSaleOnly) {
    activeChips.push({ key: 'sale', label: 'On Sale' });
  }

  if (Array.isArray(filters.colors)) {
    filters.colors.forEach((col) => {
      activeChips.push({ key: `color:${col}`, label: `Color: ${col}` });
    });
  }

  if (Array.isArray(filters.sizes)) {
    filters.sizes.forEach((sz) => {
      activeChips.push({ key: `size:${sz}`, label: `Size: ${sz}` });
    });
  }

  if (activeChips.length === 0) return null;

  const handleRemove = (key) => {
    if (onRemoveFilter) {
      onRemoveFilter(key);
    } else if (setFilters) {
      if (key === 'search' && onClearSearch) onClearSearch();
      if (key === 'category') setFilters(p => ({ ...p, category: 'all' }));
      if (key === 'price' || key === 'min_price' || key === 'max_price') {
        setFilters(p => ({ ...p, min_price: null, max_price: null }));
      }
      if (key === 'in_stock') setFilters(p => ({ ...p, inStockOnly: false, in_stock: false }));
      if (key === 'sale') setFilters(p => ({ ...p, onSaleOnly: false, sale: false }));
    }
  };

  const handleClear = () => {
    if (onClearAll) {
      onClearAll();
    } else if (resetFilters) {
      resetFilters();
    } else {
      const url = typeof route === 'function' ? route('lument.shop') : '/shopall';
      router.visit(url);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 mb-6">
      <span className="text-xs text-slate-500 dark:text-slate-400 font-medium mr-1">Active Filters:</span>
      {activeChips.map((chip, idx) => (
        <span
          key={idx}
          className="inline-flex items-center gap-1.5 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 text-xs px-3 py-1 rounded-xl font-medium"
        >
          <span>{chip.label}</span>
          <button
            type="button"
            onClick={() => handleRemove(chip.key)}
            className="hover:text-indigo-950 dark:hover:text-white cursor-pointer transition"
          >
            <X className="w-3 h-3" />
          </button>
        </span>
      ))}

      <button
        type="button"
        onClick={handleClear}
        className="text-xs text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 underline underline-offset-2 ml-2 cursor-pointer transition"
      >
        Clear All
      </button>
    </div>
  );
};
