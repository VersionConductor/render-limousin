import React, { useState, useEffect } from "react";
import { ArrowUpDown, Filter, Grid3X3, LayoutGrid, List, Search, X } from "lucide-react";
import { router } from "@inertiajs/react";

export const ShopToolbar = ({
  searchQuery = '',
  onSearchChange,
  onClearSearch,
  sortBy = 'popular',
  onSortChange,
  viewMode = 'grid-4',
  setViewMode,
  totalResults = 0,
  onOpenMobileFilters,
  onResetFilters,
  // Backward compatibility:
  setSearchQuery,
  setSortBy,
}) => {
  const [localSearch, setLocalSearch] = useState(searchQuery || '');

  useEffect(() => {
    setLocalSearch(searchQuery || '');
  }, [searchQuery]);

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    if (onSearchChange) {
      onSearchChange(localSearch.trim());
    } else if (setSearchQuery) {
      setSearchQuery(localSearch.trim());
    }
  };

  const handleClear = () => {
    setLocalSearch('');
    if (onClearSearch) {
      onClearSearch();
    } else if (setSearchQuery) {
      setSearchQuery('');
    }
  };

  const handleSortSelect = (val) => {
    if (onSortChange) {
      onSortChange(val);
    } else if (setSortBy) {
      setSortBy(val);
    }
  };

  const handleReset = () => {
    if (onResetFilters) {
      onResetFilters();
    } else {
      const url = typeof route === 'function' ? route('lument.shop') : '/shopall';
      router.visit(url);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-3.5 rounded-2xl mb-6 backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
      {/* Left Area: Reset / All Products Button & In-Page Search */}
      <div className="flex items-center gap-3 w-full md:w-auto flex-1">
        <button
          type="button"
          onClick={handleReset}
          className="text-xs text-slate-700 dark:text-slate-300 px-3.5 py-2 bg-slate-100 dark:bg-slate-950/80 hover:bg-slate-200 dark:hover:bg-slate-800 font-semibold rounded-xl border border-slate-200 dark:border-slate-800 hover:text-indigo-600 dark:hover:text-white transition cursor-pointer shrink-0"
        >
          All Products
        </button>

        {/* In-page live search input */}
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Search catalog..."
            className="w-full bg-slate-100 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 focus:border-indigo-500 rounded-xl pl-[30px] pr-8 py-1.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition"
          />
          {localSearch ? (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : null}
        </form>
      </div>

      {/* Right Area: Mobile Filters, Sort Dropdown & Grid View Switcher */}
      <div className="flex items-center justify-between md:justify-end gap-3 w-full md:w-auto">
        {/* Mobile Filter Button Trigger */}
        <button
          type="button"
          onClick={onOpenMobileFilters}
          className="lg:hidden flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
        >
          <Filter className="w-3.5 h-3.5 text-indigo-500" />
          <span>Filters</span>
        </button>

        {/* Sort Dropdown */}
        <div className="relative flex items-center gap-2 bg-slate-100 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-xl text-xs">
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="text-slate-500 dark:text-slate-400 hidden sm:inline">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => handleSortSelect(e.target.value)}
            className="bg-transparent text-slate-800 dark:text-white border-none focus:ring-0 focus:outline-none font-semibold cursor-pointer text-xs pr-2"
          >
            <option value="popular" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white">Most Popular</option>
            <option value="new" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white">Newest</option>
            <option value="price-low" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white">Price: Low to High</option>
            <option value="price-high" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white">Price: High to Low</option>
            <option value="rating" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white">Highest Rated</option>
          </select>
        </div>

        {/* View Mode Grid/List Switcher */}
        <div className="hidden sm:flex items-center bg-slate-100 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-1 rounded-xl gap-1">
          <button
            type="button"
            onClick={() => setViewMode && setViewMode('grid-4')}
            title="4 Column Grid"
            className={`p-1.5 rounded-lg transition cursor-pointer ${
              viewMode === 'grid-4' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Grid3X3 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setViewMode && setViewMode('grid-3')}
            title="3 Column Grid"
            className={`p-1.5 rounded-lg transition cursor-pointer ${
              viewMode === 'grid-3' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setViewMode && setViewMode('list')}
            title="List View"
            className={`p-1.5 rounded-lg transition cursor-pointer ${
              viewMode === 'list' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
