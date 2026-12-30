import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { FALLBACK_IMAGE, resolveImage } from '@/utils/format';

export default function TrendingCard({ product, featured, fullWidth, description }) {
    const categoryName = product.category?.name;
    const href = categoryName
        ? `/shopall?category=${encodeURIComponent(categoryName)}`
        : '/shopall';
    const span = fullWidth ? 'md:col-span-3' : featured ? 'md:col-span-2' : '';

    return (
        <div
            className={`${span} relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-white/10 group h-[380px] p-6 md:p-8 flex flex-col justify-end shadow-xl min-w-0`}
        >
            <img
                src={resolveImage(product.image)}
                alt={product.name || 'Trending product'}
                className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 transition duration-700"
                onError={(e) => {
                    e.currentTarget.src = FALLBACK_IMAGE;
                }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-transparent" />

            <div className="relative z-10 space-y-2">
                {product.sku && (
                    <span
                        className={`${
                            featured ? 'bg-indigo-600' : 'bg-amber-500'
                        } text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider backdrop-blur-md inline-block`}
                    >
                        {product.sku}
                    </span>
                )}
                <h3
                    className={`${
                        featured ? 'text-2xl sm:text-3xl' : 'text-xl'
                    } font-black text-white break-words`}
                >
                    {product.name}
                </h3>
                {description && (
                    <p className="text-slate-300 text-xs sm:text-sm max-w-md">{description}</p>
                )}
                <Link
                    href={href}
                    className={`inline-flex items-center gap-2 pt-1 ${
                        featured
                            ? 'text-indigo-400 hover:text-indigo-300'
                            : 'text-amber-400 hover:text-amber-300'
                    } font-bold text-xs transition`}
                >
                    <span>{featured ? 'Explore Ecosystem' : 'Discover Luxury'}</span>
                    <ArrowRight className="w-4 h-4" />
                </Link>
            </div>
        </div>
    );
}
