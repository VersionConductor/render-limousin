import React, { useMemo } from 'react';
import TrendingCard from '@/Components/Home/TrendingCard';
import { toPlainText } from '@/utils/format';

const EMPTY_ARRAY = [];
const MAX_CHARS = 120;

export default function TrendingBento({ trendings = EMPTY_ARRAY }) {
    // Only the two trending products shown in the bento
    const trendingList = useMemo(
        () => (Array.isArray(trendings) ? trendings.filter(Boolean).slice(0, 2) : EMPTY_ARRAY),
        [trendings]
    );

    const featuredDescription = useMemo(
        () => toPlainText(trendingList[0]?.details?.description, MAX_CHARS),
        [trendingList]
    );

    return (
        <section className="py-16 sm:py-24 bg-white dark:bg-[#0E1427] transition-colors">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-2xl mx-auto mb-12">
                    <span className="text-indigo-600 dark:text-indigo-400 font-extrabold text-xs tracking-widest uppercase">
                        Curated Tech & Lifestyle
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mt-1">
                        Featured Collections Bento
                    </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {trendingList.length === 0 ? (
                        <div className="md:col-span-3 h-[380px] rounded-3xl border border-dashed border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#151d38] flex items-center justify-center text-slate-500 dark:text-slate-400">
                            <span className="text-base">No trending products yet</span>
                        </div>
                    ) : (
                        trendingList.map((item, idx) => (
                            <TrendingCard
                                key={item.id ?? idx}
                                product={item}
                                featured={idx === 0}
                                fullWidth={trendingList.length === 1}
                                description={idx === 0 ? featuredDescription : ''}
                            />
                        ))
                    )}
                </div>
            </div>
        </section>
    );
}
