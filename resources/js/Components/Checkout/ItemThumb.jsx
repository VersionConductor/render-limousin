import { Heart, Package } from 'lucide-react';
import { useState } from 'react';
import { theme } from './theme';

/** Product photo with the wishlist heart (top right) and quantity badge (bottom left). */
export default function ItemThumb({ item, onToggleWishlist }) {
  const [broken, setBroken] = useState(false);
  const [liked, setLiked] = useState(Boolean(item.in_wishlist));

  const image = item.product?.image;
  const src = image?.startsWith('http') ? image : `/storage/${image ?? ''}`;

  const toggle = async () => {
    setLiked((v) => !v); // optimistic
    try {
      await onToggleWishlist?.();
    } catch {
      setLiked((v) => !v);
    }
  };

  return (
    <div className="relative h-24 w-24 shrink-0 sm:h-28 sm:w-28">
      <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800/60">
        {image && !broken ? (
          <img src={src} alt={item.product?.name ?? ''} onError={() => setBroken(true)} className="h-full w-full object-contain p-2" />
        ) : (
          <Package className={`h-7 w-7 ${theme.muted}`} />
        )}
      </div>

      <button
        type="button"
        onClick={toggle}
        aria-pressed={liked}
        aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
        className="absolute right-1.5 top-1.5 cursor-pointer rounded-full p-1 text-slate-400 transition hover:text-rose-500"
      >
        <Heart className={`h-4 w-4 ${liked ? 'fill-rose-500 text-rose-500' : ''}`} />
      </button>

      <span className="absolute -bottom-1.5 -left-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-xs font-semibold text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white">
        {item.quantity}
      </span>
    </div>
  );
}
