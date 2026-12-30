import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import CategoryIcon from '@/Components/Category/CategoryIcon';
import { resolveImage } from '@/utils/format';

export default function CategoryCard({ cat, hidden = false }) {
    const targetUrl = cat.slug
        ? `/shopall?category=${encodeURIComponent(cat.slug)}`
        : '/shopall';
    const count = Number(cat.products_count ?? cat.products?.length ?? 0);

    return (
        <Link
            href={targetUrl}
            tabIndex={hidden ? -1 : undefined}
            aria-hidden={hidden || undefined}
            // Prevent cloned cards from retaining focus on mouse click so aria-hidden never triggers a browser warning
            onMouseDown={(e) => {
                if (hidden) e.preventDefault();
            }}
            className="group relative flex h-48 w-56 shrink-0 flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-md transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-500/50 hover:shadow-2xl hover:shadow-indigo-500/10 dark:border-white/10 dark:bg-[#151d38] sm:h-52 sm:w-64"
        >
            {/* Gradient Hover Highlight */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-transparent to-pink-500/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

            {/* Top Icon / Avatar */}
            <div className="relative z-10 flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-600 shadow-inner transition-transform duration-300 group-hover:scale-110 dark:bg-indigo-500/20 dark:text-indigo-400">
                    <CategoryIcon
                        src={resolveImage(cat.image_url || cat.image, null)}
                        alt={cat.name}
                    />
                </div>

                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-400 transition-colors group-hover:border-indigo-500/30 group-hover:text-indigo-500 dark:border-white/10 dark:bg-white/5">
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
            </div>

            {/* Bottom Info */}
            <div className="relative z-10 space-y-1">
                <h3 className="truncate text-sm font-extrabold text-slate-900 transition-colors group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-300 sm:text-base">
                    {cat.name}
                </h3>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium">
                        {count} {count === 1 ? 'product' : 'products'}
                    </span>
                    <span className="text-[11px] font-semibold text-indigo-600 group-hover:underline dark:text-indigo-400">
                        Shop Now &rarr;
                    </span>
                </div>
            </div>
        </Link>
    );
}
