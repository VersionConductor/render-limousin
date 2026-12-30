import { Zap } from "lucide-react";
import React from "react";

export const ShopHero = ({ totalItems }) => {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-50 via-white to-purple-50 dark:from-slate-900 dark:via-indigo-950 dark:to-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-10 mb-8 shadow-sm dark:shadow-2xl transition-colors">
      <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 -mb-12 w-64 h-64 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            <span>Store</span>
            <span>/</span>
            <span>Catalog</span>
            <span className="bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 px-2 py-0.5 rounded-md text-[10px] lowercase">
              {totalItems} items
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            Explore <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">Next-Gen</span> Gear
          </h1>

          <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm leading-relaxed">
            Discover precision electronics, aerospace wearables, and studio audio systems crafted with premium materials.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto bg-white/80 dark:bg-slate-950/60 backdrop-blur-md border border-slate-200 dark:border-slate-800 p-3 rounded-2xl shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-500/20 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900 dark:text-white">Free Express Shipping</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">On all orders over $150</p>
          </div>
        </div>
      </div>
    </div>
  );
};