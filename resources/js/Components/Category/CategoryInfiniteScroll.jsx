import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import CategoryCard from '@/Components/Category/CategoryCard';

const AUTO_SPEED = 40; // pixels per second
const MIN_ITEMS_PER_GROUP = 10; // keeps one group wider than the screen so the loop never shows a gap
const BUTTON_STEP = 320;

export default function CategoryInfiniteScroll({ categories = [] }) {
    const scrollContainerRef = useRef(null);
    const groupRef = useRef(null);
    const hoverRef = useRef(false);
    const offscreenRef = useRef(false);
    const pauseUntilRef = useRef(0);

    const categoryCount = Array.isArray(categories) ? categories.length : 0;

    useEffect(() => {
        const el = scrollContainerRef.current;
        const group = groupRef.current;
        if (!el || !group) return undefined;

        const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        const speed = reduceMotion ? 0 : AUTO_SPEED;

        // Three identical groups are rendered. We always stay inside the middle one,
        // and quietly jump by one group width when we leave it, so the loop is seamless
        // in both directions (auto-scroll, arrows, swipe and trackpad).
        let pos = group.offsetWidth;
        el.scrollLeft = pos;

        let last = performance.now();
        let raf = 0;

        const tick = (now) => {
            const dt = Math.min(now - last, 64);
            last = now;

            const g = group.offsetWidth;
            if (g > 0) {
                const paused =
                    hoverRef.current ||
                    offscreenRef.current ||
                    document.hidden ||
                    now < pauseUntilRef.current ||
                    speed === 0;

                // While paused, follow whatever the user does; otherwise keep our own
                // fractional position so slow speeds do not get rounded away.
                let current = paused ? el.scrollLeft : pos + (speed * dt) / 1000;

                if (current >= 2 * g) current -= g;
                else if (current < g) current += g;

                if (current !== el.scrollLeft) el.scrollLeft = current;
                pos = current;
            }

            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);

        const pauseFor = (ms) => {
            pauseUntilRef.current = performance.now() + ms;
        };
        const onEnter = () => {
            hoverRef.current = true;
        };
        const onLeave = () => {
            hoverRef.current = false;
        };
        const onTouch = () => pauseFor(2500);
        const onWheel = () => pauseFor(1500);

        el.addEventListener('mouseenter', onEnter);
        el.addEventListener('mouseleave', onLeave);
        el.addEventListener('focusin', onEnter);
        el.addEventListener('focusout', onLeave);
        el.addEventListener('touchstart', onTouch, { passive: true });
        el.addEventListener('touchmove', onTouch, { passive: true });
        el.addEventListener('touchend', onTouch, { passive: true });
        el.addEventListener('wheel', onWheel, { passive: true });

        let observer;
        if ('IntersectionObserver' in window) {
            observer = new IntersectionObserver(([entry]) => {
                offscreenRef.current = !entry.isIntersecting;
            });
            observer.observe(el);
        }

        return () => {
            cancelAnimationFrame(raf);
            observer?.disconnect();
            el.removeEventListener('mouseenter', onEnter);
            el.removeEventListener('mouseleave', onLeave);
            el.removeEventListener('focusin', onEnter);
            el.removeEventListener('focusout', onLeave);
            el.removeEventListener('touchstart', onTouch);
            el.removeEventListener('touchmove', onTouch);
            el.removeEventListener('touchend', onTouch);
            el.removeEventListener('wheel', onWheel);
        };
    }, [categoryCount]);

    if (categoryCount === 0) {
        return null;
    }

    // Repeat the list until one group is comfortably wider than the screen
    const repeat = Math.max(1, Math.ceil(MIN_ITEMS_PER_GROUP / categoryCount));
    const groupItems = Array.from({ length: repeat }).flatMap(() => categories);

    const scrollByStep = (direction) => {
        const el = scrollContainerRef.current;
        if (!el) return;
        pauseUntilRef.current = performance.now() + 1200;
        el.scrollBy({ left: direction * BUTTON_STEP, behavior: 'smooth' });
    };

    return (
        <section className="py-14 sm:py-20 relative overflow-hidden bg-slate-50 dark:bg-[#0B1020] border-y border-slate-200 dark:border-white/10 transition-colors">
            {/* Ambient Lighting */}
            <div className="absolute top-1/2 left-1/3 -translate-y-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-500/10 dark:bg-indigo-600/15 blur-[120px] pointer-events-none rounded-full" />
            <div className="absolute bottom-4 right-1/4 w-80 h-80 bg-pink-500/10 dark:bg-pink-600/15 blur-[120px] pointer-events-none rounded-full" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 mb-8 sm:mb-12">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                        <div className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-extrabold text-xs uppercase tracking-widest mb-2">
                            <Sparkles className="w-4 h-4" />
                            <span>Curated Collections</span>
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                            Browse by{' '}
                            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">
                                Category
                            </span>
                        </h2>
                    </div>

                    <div className="flex items-center gap-3">
                        <p className="hidden md:block text-slate-500 dark:text-slate-400 text-xs max-w-xs text-right">
                            Hover over cards to pause. Click to explore products.
                        </p>
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => scrollByStep(-1)}
                                className="p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151d38] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-white transition shadow-sm"
                                aria-label="Previous categories"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => scrollByStep(1)}
                                className="p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151d38] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-white transition shadow-sm"
                                aria-label="Next categories"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Infinite horizontal carousel: scrolls on its own, and can still be swiped or moved with the arrows */}
            <div
                ref={scrollContainerRef}
                className="w-full max-w-full overflow-x-auto overflow-y-hidden relative py-3 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
        <div className="flex w-max">
            {[0, 1, 2].map((groupIndex) => {
                const isClone = groupIndex !== 0;

                return (
                    <div
                        key={groupIndex}
                        ref={groupIndex === 0 ? groupRef : undefined}
                        className="flex shrink-0 gap-4 sm:gap-5 pr-4 sm:pr-5"
                    >
                        {groupItems.map((cat, idx) => (
                            <CategoryCard
                                key={`${groupIndex}-${cat.id ?? cat.slug ?? 'cat'}-${idx}`}
                                cat={cat}
                                hidden={isClone}
                            />
                        ))}
                    </div>
                );
            })}
        </div>

            </div>
        </section>
    );
}
