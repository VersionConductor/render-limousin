import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Link } from '@inertiajs/react';
import {
    ChevronLeft,
    ChevronRight,
    Eye,
    ShoppingBag,
    Sparkles,
} from 'lucide-react';
import { formatPrice } from '@/utils/format';

function parseColors(rawColors) {
    if (Array.isArray(rawColors)) return rawColors;
    if (typeof rawColors === 'string' && rawColors.trim()) {
        try {
            const parsed = JSON.parse(rawColors);
            if (Array.isArray(parsed)) return parsed;
        } catch {
            return rawColors
                .split(',')
                .map((c) => c.trim())
                .filter(Boolean);
        }
    }
    return [];
}

function resolveImageUrl(image) {
    if (!image || typeof image !== 'string') return null;
    if (
        image.startsWith('http://') ||
        image.startsWith('https://') ||
        image.startsWith('data:') ||
        image.startsWith('/')
    ) {
        return image;
    }
    return `/storage/${image}`;
}

function stripHtml(html) {
    if (!html || typeof html !== 'string') return '';
    return html
        .replace(/<[^>]*>/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&nbsp;/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

export default function HeroSection({
    heros = [],
    selectedColor: controlledColor,
    onSelectColor,
    onQuickView,
    autoPlayInterval = 6000,
}) {
    const slides = Array.isArray(heros) ? heros : heros ? [heros] : [];
    const [currentIndex, setCurrentIndex] = useState(0);
    const [internalColor, setInternalColor] = useState(null);
    const [isPaused, setIsPaused] = useState(false);
    const touchStartX = useRef(null);

    const totalSlides = slides.length;
    const activeHero = slides[currentIndex] || {};

    // Read from `color` (your schema) with fallback to `colors`
    const activeColors = useMemo(
        () => parseColors(activeHero.color ?? activeHero.colors),
        [activeHero.color, activeHero.colors]
    );

    const activeColor = controlledColor ?? internalColor ?? activeColors[0];

    const handleColorSelect = (color) => {
        setInternalColor(color);
        onSelectColor?.(color, activeHero);
    };

    const goToSlide = useCallback(
        (index) => {
            if (totalSlides <= 1) return;
            const nextIndex = (index + totalSlides) % totalSlides;
            setCurrentIndex(nextIndex);

            const nextSlideObj = slides[nextIndex] || {};
            const nextColors = parseColors(
                nextSlideObj.color ?? nextSlideObj.colors
            );
            const defaultNextColor = nextColors[0] || null;
            setInternalColor(defaultNextColor);
            if (defaultNextColor) {
                onSelectColor?.(defaultNextColor, nextSlideObj);
            }
        },
        [totalSlides, slides, onSelectColor]
    );

    const nextSlide = useCallback(
        () => goToSlide(currentIndex + 1),
        [currentIndex, goToSlide]
    );

    const prevSlide = useCallback(
        () => goToSlide(currentIndex - 1),
        [currentIndex, goToSlide]
    );

    useEffect(() => {
        if (currentIndex >= totalSlides && totalSlides > 0) {
            setCurrentIndex(0);
        }
    }, [currentIndex, totalSlides]);

    useEffect(() => {
        if (totalSlides <= 1 || isPaused) return;
        const timer = setInterval(nextSlide, autoPlayInterval);
        return () => clearInterval(timer);
    }, [totalSlides, isPaused, nextSlide, autoPlayInterval]);

    const handleTouchStart = (e) => {
        touchStartX.current = e.touches[0].clientX;
    };

    const handleTouchEnd = (e) => {
        if (touchStartX.current === null || totalSlides <= 1) return;
        const deltaX = e.changedTouches[0].clientX - touchStartX.current;
        if (Math.abs(deltaX) > 40) {
            deltaX < 0 ? nextSlide() : prevSlide();
        }
        touchStartX.current = null;
    };

    if (!totalSlides) return null;

    const salePrice = Number(activeHero.price);
    const regularPrice = Number(activeHero.regular_price);
    const hasSalePrice =
        Boolean(activeHero.is_sale) && salePrice > 0 && salePrice < regularPrice;

    const words = activeHero.name?.trim().split(/\s+/) || [];
    const mainTitle =
        words.length > 1 ? words.slice(0, -1).join(' ') : 'Flagship';
    const highlightTitle =
        words.length > 0 ? words[words.length - 1] : 'Edition';

    // Read description from `details.description` with fallback to top-level `description`
    const plainDescription = stripHtml(
        activeHero.details?.description ?? activeHero.description
    );

    // Dynamic badge text from brand / flags
    const badgeLabel = [
        activeHero.details?.brand,
        activeHero.is_new
            ? 'New Arrival'
            : activeHero.is_trending
              ? 'Trending'
              : 'Featured Release',
    ]
        .filter(Boolean)
        .join(' • ');

    return (
        <section
            className="relative w-full overflow-hidden flex items-center justify-center min-h-[calc(100svh-5rem)] lg:min-h-[640px] py-12 sm:py-16 lg:py-20"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >
            <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
                    {/* Left Column: Text & Controls */}
                    <div className="lg:col-span-6 min-w-0 space-y-6 text-center lg:text-left order-2 lg:order-1">
                        {/* Top Badge + Slide Counter */}
                        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-xs font-semibold tracking-wide shadow-sm">
                                <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                                <span>{badgeLabel}</span>
                            </div>

                            {totalSlides > 1 && (
                                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                                    {String(currentIndex + 1).padStart(2, '0')} /{' '}
                                    {String(totalSlides).padStart(2, '0')}
                                </span>
                            )}
                        </div>

                        {/* Slide Text Content */}
                        <div
                            key={activeHero.id ?? currentIndex}
                            className="space-y-6 transition-all duration-300"
                        >
                            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.1] break-words">
                                {mainTitle}{' '}
                                <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">
                                    {highlightTitle}
                                </span>
                            </h1>

                            {plainDescription && (
                                <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed max-w-xl mx-auto lg:mx-0 line-clamp-3">
                                    {plainDescription}
                                </p>
                            )}

                            {/* Price & Finish Swatches */}
                            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-6">
                                <div className="flex items-baseline gap-3">
                                    {hasSalePrice ? (
                                        <>
                                            <span className="text-2xl font-black text-slate-900 dark:text-white">
                                                {formatPrice(salePrice)}
                                            </span>
                                            <span className="text-slate-500 dark:text-slate-400 line-through text-base font-semibold">
                                                {formatPrice(regularPrice)}
                                            </span>
                                        </>
                                    ) : (
                                        <span className="text-2xl font-black text-slate-900 dark:text-white">
                                            {formatPrice(
                                                regularPrice || salePrice
                                            )}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                                <Link
                                    href="/shopall"
                                    className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                                >
                                    <ShoppingBag className="w-5 h-5" />
                                    <span>Explore All Products</span>
                                </Link>

                                <button
                                    type="button"
                                    onClick={() => onQuickView?.(activeHero)}
                                    className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-white dark:bg-[#151d38] border border-slate-300 dark:border-white/10 hover:border-slate-400 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white font-semibold text-sm transition flex items-center justify-center gap-2 shadow-sm"
                                >
                                    <Eye className="w-4 h-4" />
                                    <span>Quick View</span>
                                </button>
                            </div>
                        </div>

                        {/* Slider Controls */}
                        {totalSlides > 1 && (
                            <div className="pt-4 flex items-center justify-center lg:justify-start gap-4">
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={prevSlide}
                                        aria-label="Previous slide"
                                        className="p-2.5 rounded-xl bg-white dark:bg-[#151d38] border border-slate-300 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-white transition shadow-sm"
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={nextSlide}
                                        aria-label="Next slide"
                                        className="p-2.5 rounded-xl bg-white dark:bg-[#151d38] border border-slate-300 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-white transition shadow-sm"
                                    >
                                        <ChevronRight className="w-4 h-4" />
                                    </button>
                                </div>

                                <div className="flex items-center gap-2">
                                    {slides.map((slide, idx) => (
                                        <button
                                            key={slide.id ?? idx}
                                            type="button"
                                            onClick={() => goToSlide(idx)}
                                            aria-label={`Go to slide ${idx + 1}`}
                                            className={`h-2.5 rounded-full transition-all ${
                                                idx === currentIndex
                                                    ? 'w-8 bg-gradient-to-r from-indigo-500 to-pink-500'
                                                    : 'w-2.5 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
                                            }`}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column: Sliding Image Carousel */}
                    <div className="lg:col-span-6 relative flex items-center justify-center order-1 lg:order-2">
                        {/* Ambient Glow */}
                        <div
                            className="absolute -inset-4 rounded-3xl blur-3xl opacity-30 transition-colors duration-500 pointer-events-none"
                            style={{
                                backgroundColor: activeColor || '#6366f1',
                            }}
                        />

                        {/* Image Slider Viewport */}
                        <div className="relative w-full max-w-md sm:max-w-lg aspect-square max-h-[380px] sm:max-h-[460px] lg:max-h-[500px] rounded-3xl bg-white/80 dark:bg-[#151d38]/80 backdrop-blur-xl border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden">
                            {/* Horizontal Sliding Track */}
                            <div
                                className="flex h-full w-full transition-transform duration-500 ease-out"
                                style={{
                                    transform: `translateX(-${currentIndex * 100}%)`,
                                }}
                            >
                                {slides.map((slide, idx) => {
                                    const imgSrc = resolveImageUrl(slide.image);
                                    return (
                                        <div
                                            key={slide.id ?? idx}
                                            className="w-full h-full shrink-0 p-6 sm:p-10 flex items-center justify-center"
                                        >
                                            {imgSrc ? (
                                                <img
                                                    src={imgSrc}
                                                    alt={
                                                        slide.name ||
                                                        `Hero Slide ${idx + 1}`
                                                    }
                                                    className="w-full h-full object-contain drop-shadow-2xl select-none transition-transform duration-500 hover:scale-105"
                                                    draggable="false"
                                                />
                                            ) : (
                                                <div className="text-sm font-medium text-slate-400 dark:text-slate-500">
                                                    No preview image available
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Overlay Prev/Next Arrows when multiple slides exist */}
                            {totalSlides > 1 && (
                                <>
                                    <button
                                        type="button"
                                        onClick={prevSlide}
                                        aria-label="Previous image"
                                        className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 dark:bg-slate-900/70 backdrop-blur-md border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:scale-110 transition shadow-md"
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={nextSlide}
                                        aria-label="Next image"
                                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 dark:bg-slate-900/70 backdrop-blur-md border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:scale-110 transition shadow-md"
                                    >
                                        <ChevronRight className="w-4 h-4" />
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
