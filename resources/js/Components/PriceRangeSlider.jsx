import React, { useCallback, useEffect, useRef, useState } from 'react';
import { getCurrency } from '@/utils/store';

function getCurrencySymbol(code) {
  try {
    return (
      new Intl.NumberFormat('en-US', { style: 'currency', currency: code })
        .formatToParts(0)
        .find((part) => part.type === 'currency')?.value ?? code
    );
  } catch {
    return code;
  }
}

/**
 * Accessible dual-handle price range slider with inline min/max editing.
 * Converts base USD bounds/filters into the active storefront currency for display
 * and converts back to USD when applying so backend filtering stays accurate.
 */
export default function PriceRangeSlider({
  minPrice = null,
  maxPrice = null,
  minLimit = 0,
  maxLimit = 2000,
  onApply,
  onReset,
}) {
  const { code: currencyCode, rate: rawRate } = getCurrency();
  const rate = Number(rawRate) > 0 ? Number(rawRate) : 1;
  const currencySymbol = getCurrencySymbol(currencyCode || 'USD');

  const MIN_PRICE = Math.floor((Number(minLimit) || 0) * rate);
  const MAX_PRICE = Math.max(
    MIN_PRICE + Math.max(1, Math.round(50 * rate)),
    Math.ceil((Number(maxLimit) || 2000) * rate)
  );
  const rangeSpan = MAX_PRICE - MIN_PRICE;
  const step = Math.max(1, Math.round(rangeSpan / 50));
  const minGap = Math.max(step, Math.round(rangeSpan / 25));

  const toDisplayMin = (usd) => (usd != null ? Math.floor(Number(usd) * rate) : null);
  const toDisplayMax = (usd) => (usd != null ? Math.ceil(Number(usd) * rate) : null);
  const toBaseUsd = (displayVal) => Number((Number(displayVal) / rate).toFixed(2));

  const clampMin = (v) => Math.max(MIN_PRICE, Math.min(Number(v), MAX_PRICE - minGap));
  const clampMax = (v) => Math.min(MAX_PRICE, Math.max(Number(v), MIN_PRICE + minGap));

  const initialMin = minPrice != null ? clampMin(toDisplayMin(minPrice)) : MIN_PRICE;
  const initialMax = maxPrice != null ? clampMax(toDisplayMax(maxPrice)) : MAX_PRICE;

  const [minVal, setMinVal] = useState(initialMin);
  const [maxVal, setMaxVal] = useState(initialMax);
  const [tempMin, setTempMin] = useState(String(initialMin));
  const [tempMax, setTempMax] = useState(String(initialMax));
  const [dragging, setDragging] = useState(null); // 'min' | 'max' | null

  const trackRef = useRef(null);

  // Sync slider when URL/server filters or currency change (e.g. Back button or Clear All)
  useEffect(() => {
    const nextMin = minPrice != null ? clampMin(toDisplayMin(minPrice)) : MIN_PRICE;
    const nextMax = maxPrice != null ? clampMax(toDisplayMax(maxPrice)) : MAX_PRICE;
    setMinVal(nextMin);
    setMaxVal(nextMax);
    setTempMin(String(nextMin));
    setTempMax(String(nextMax));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minPrice, maxPrice, MIN_PRICE, MAX_PRICE, rate]);

  const toPercent = (value) => Math.max(0, Math.min(100, ((value - MIN_PRICE) / rangeSpan) * 100));
  const minPercent = toPercent(minVal);
  const maxPercent = toPercent(maxVal);

  const handlePointerMove = useCallback(
    (clientX) => {
      if (!trackRef.current || !dragging) return;
      const rect = trackRef.current.getBoundingClientRect();
      const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
      const raw = Math.round((MIN_PRICE + (pct / 100) * rangeSpan) / step) * step;

      if (dragging === 'min') {
        const next = Math.max(MIN_PRICE, Math.min(raw, maxVal - minGap));
        setMinVal(next);
        setTempMin(String(next));
      } else {
        const next = Math.min(MAX_PRICE, Math.max(raw, minVal + minGap));
        setMaxVal(next);
        setTempMax(String(next));
      }
    },
    [dragging, MIN_PRICE, MAX_PRICE, rangeSpan, step, minGap, minVal, maxVal]
  );

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e) => handlePointerMove(e.touches ? e.touches[0].clientX : e.clientX);
    const onUp = () => setDragging(null);

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };
  }, [dragging, handlePointerMove]);

  // Keyboard support for slider handles (Left/Right arrows)
  const handleKeyDown = (handle) => (e) => {
    const delta = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? step : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -step : 0;
    if (!delta) return;
    e.preventDefault();

    if (handle === 'min') {
      const next = Math.max(MIN_PRICE, Math.min(minVal + delta, maxVal - minGap));
      setMinVal(next);
      setTempMin(String(next));
    } else {
      const next = Math.min(MAX_PRICE, Math.max(maxVal + delta, minVal + minGap));
      setMaxVal(next);
      setTempMax(String(next));
    }
  };

  const commitMinInput = () => {
    const parsed = parseInt(tempMin.replace(/[^0-9]/g, ''), 10);
    const next = Number.isNaN(parsed) ? MIN_PRICE : Math.max(MIN_PRICE, Math.min(parsed, maxVal - minGap));
    setMinVal(next);
    setTempMin(String(next));
    return next;
  };

  const commitMaxInput = () => {
    const parsed = parseInt(tempMax.replace(/[^0-9]/g, ''), 10);
    const next = Number.isNaN(parsed) ? MAX_PRICE : Math.min(MAX_PRICE, Math.max(parsed, minVal + minGap));
    setMaxVal(next);
    setTempMax(String(next));
    return next;
  };

  const handleApply = () => {
    const parsedMin = parseInt(tempMin.replace(/[^0-9]/g, ''), 10);
    const parsedMax = parseInt(tempMax.replace(/[^0-9]/g, ''), 10);

    let nextMin = Number.isNaN(parsedMin) ? MIN_PRICE : Math.max(MIN_PRICE, Math.min(parsedMin, MAX_PRICE - minGap));
    let nextMax = Number.isNaN(parsedMax) ? MAX_PRICE : Math.min(MAX_PRICE, Math.max(parsedMax, MIN_PRICE + minGap));

    if (nextMin > nextMax - minGap) {
      nextMax = Math.min(MAX_PRICE, nextMin + minGap);
      if (nextMin > nextMax - minGap) {
        nextMin = Math.max(MIN_PRICE, nextMax - minGap);
      }
    }

    setMinVal(nextMin);
    setMaxVal(nextMax);
    setTempMin(String(nextMin));
    setTempMax(String(nextMax));

    onApply?.({
      min_price: nextMin > MIN_PRICE ? toBaseUsd(nextMin) : null,
      max_price: nextMax < MAX_PRICE ? toBaseUsd(nextMax) : null,
    });
  };

  const handleReset = () => {
    setMinVal(MIN_PRICE);
    setMaxVal(MAX_PRICE);
    setTempMin(String(MIN_PRICE));
    setTempMax(String(MAX_PRICE));
    onReset?.();
  };

  const hasCustomRange = minVal > MIN_PRICE || maxVal < MAX_PRICE;

  return (
    <div className="space-y-4">
      {/* Track & Handles */}
      <div
        ref={trackRef}
        className="relative flex h-6 w-full cursor-pointer touch-none select-none items-center"
      >
        <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800" />
        <div
          className="absolute h-1.5 rounded-full bg-indigo-500"
          style={{
            left: `${minPercent}%`,
            width: `${Math.max(0, maxPercent - minPercent)}%`,
          }}
        />

        <button
          type="button"
          role="slider"
          aria-label="Minimum price"
          aria-valuemin={MIN_PRICE}
          aria-valuemax={maxVal - minGap}
          aria-valuenow={minVal}
          onMouseDown={() => setDragging('min')}
          onTouchStart={() => setDragging('min')}
          onKeyDown={handleKeyDown('min')}
          style={{ left: `${minPercent}%` }}
          className={`absolute h-4 w-4 -translate-x-1/2 rounded-full border-2 border-indigo-600 bg-white shadow-sm transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-indigo-400 dark:bg-[#131B35] ${
            dragging === 'min' ? 'scale-125' : 'hover:scale-110'
          }`}
        />

        <button
          type="button"
          role="slider"
          aria-label="Maximum price"
          aria-valuemin={minVal + minGap}
          aria-valuemax={MAX_PRICE}
          aria-valuenow={maxVal}
          onMouseDown={() => setDragging('max')}
          onTouchStart={() => setDragging('max')}
          onKeyDown={handleKeyDown('max')}
          style={{ left: `${maxPercent}%` }}
          className={`absolute h-4 w-4 -translate-x-1/2 rounded-full border-2 border-indigo-600 bg-white shadow-sm transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-indigo-400 dark:bg-[#131B35] ${
            dragging === 'max' ? 'scale-125' : 'hover:scale-110'
          }`}
        />
      </div>

      {/* Explicit Min / Max Number Inputs */}
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label htmlFor="price-min-input" className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Min ({currencySymbol})
          </label>
          <input
            id="price-min-input"
            type="text"
            inputMode="numeric"
            value={tempMin}
            onChange={(e) => setTempMin(e.target.value)}
            onBlur={commitMinInput}
            onKeyDown={(e) => e.key === 'Enter' && handleApply()}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-900 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-[#0E1427] dark:text-white"
          />
        </div>

        <div>
          <label htmlFor="price-max-input" className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Max ({currencySymbol})
          </label>
          <input
            id="price-max-input"
            type="text"
            inputMode="numeric"
            value={tempMax}
            onChange={(e) => setTempMax(e.target.value)}
            onBlur={commitMaxInput}
            onKeyDown={(e) => e.key === 'Enter' && handleApply()}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-900 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-[#0E1427] dark:text-white"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-0.5">
        <button
          type="button"
          onClick={handleReset}
          disabled={!hasCustomRange}
          className="text-xs font-medium text-slate-500 transition hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-400 dark:hover:text-rose-400"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={handleApply}
          className="rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          Apply Price
        </button>
      </div>
    </div>
  );
}
