import React, { useEffect, useRef } from 'react';
import { useProductSearch } from '@/lib/useProductSearch';
import { router } from '@inertiajs/react';
import { ArrowRight, ChevronRight, Loader2, Search, X } from 'lucide-react';

export default function GlobalSearchModal({ isOpen, onClose }) {
  const inputRef = useRef(null);
  const searchUrl = typeof route === 'function' ? route('lument.search') : '/shopall/search';
  const { query, setQuery, results, isLoading, clear } = useProductSearch(searchUrl, 500);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      clear();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      onClose();
      router.visit(`/shopall?search=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-950/60 dark:bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative z-10 bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800 rounded-3xl max-w-xl w-full p-4 sm:p-5 shadow-2xl space-y-4 transition-colors">
        {/* Search Input Bar */}
        <form onSubmit={handleSubmit} className="flex items-center gap-3 bg-slate-100 dark:bg-[#0E1427] px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 focus-within:border-indigo-500 transition">
          <Search className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, brands, or categories..."
            className="w-full bg-transparent text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm focus:outline-none border-none focus:ring-0 p-0"
          />
          {isLoading && <Loader2 className="w-4 h-4 text-indigo-500 animate-spin shrink-0" />}
          {query && !isLoading && (
            <button
              type="button"
              onClick={clear}
              className="text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white border-l border-slate-200 dark:border-slate-800 pl-3 ml-1 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </form>

        {/* Results / Suggestions Area */}
        <div className="max-h-80 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
          {isLoading && results.length === 0 && (
            <div className="py-8 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-500" /> Searching catalog...
            </div>
          )}

          {!isLoading && query.trim().length >= 2 && results.length === 0 && (
            <div className="py-8 text-center">
              <p className="text-xs text-slate-500 dark:text-slate-400">No products matching "{query}"</p>
              <button
                type="button"
                onClick={handleSubmit}
                className="mt-3 text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-semibold"
              >
                Search all catalog anyway &rarr;
              </button>
            </div>
          )}

          {results.length > 0 && (
            <div className="space-y-1">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 px-2 pt-1">
                Matching Products ({results.length})
              </p>
              {results.map((prod) => (
                <div
                  key={prod.id}
                  onClick={() => {
                    onClose();
                    router.visit(prod.slug ? `/products/${prod.slug}` : `/shopall?search=${encodeURIComponent(query.trim())}`);
                  }}
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/80 cursor-pointer transition group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="w-10 h-10 rounded-lg object-cover bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shrink-0"
                      onError={(e) => {
                        e.currentTarget.src =
                          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=100&auto=format&fit=crop';
                      }}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition">
                        {prod.name}
                      </p>
                      <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                        {prod.category?.name && <span>{prod.category.name}</span>}
                        <span>•</span>
                        <span className="font-semibold text-indigo-600 dark:text-indigo-400">${prod.price}</span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300 group-hover:translate-x-0.5 transition" />
                </div>
              ))}
            </div>
          )}

          {query.trim().length < 2 && (
            <div className="py-4 px-2 space-y-2">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                Quick Navigation
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    router.visit('/shopall');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white transition"
                >
                  All Products
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    router.visit('/shopall?sale=1');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-pink-50 dark:bg-slate-800 text-xs font-medium text-pink-600 dark:text-pink-300 hover:bg-pink-100 dark:hover:bg-slate-700 transition"
                >
                  On Sale Deals
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    router.visit('/shopall?sort=new');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-slate-800 text-xs font-medium text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-slate-700 transition"
                >
                  New Arrivals
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        {query.trim() && (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-500 text-[11px]">Press Enter to search</span>
            <button
              onClick={handleSubmit}
              className="flex items-center gap-1.5 font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition"
            >
              <span>View all results</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
