import { X } from 'lucide-react';
import { formatMoney } from '@/utils/money';
import ItemThumb from './ItemThumb';
import QuantitySelect from './QuantitySelect';
import { theme } from './theme';

export default function OrderItem({
    item,
    imageSrc,
    currency,
    busy,
    canRemove = true,
    onQuantityChange,
    onRemove,
    onToggleWishlist,
}) {
    const variants = [
        item.edition ?? item.variant,
        item.color,
        item.size,
    ].filter(Boolean);
    const subtitle = item.product?.short_description ?? item.product?.tagline;

    return (
      <div className="flex items-center gap-3">
          <img
              src={imageSrc}
              alt={item.product?.name}
              className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 bg-slate-100 object-cover dark:border-slate-800 dark:bg-slate-950"
              onError={(e) => {
                  e.currentTarget.src =
                      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=200&auto=format&fit=crop';
              }}
          />
          <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                  {item.product?.name}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Qty:{' '}
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {item.quantity}
                  </span>{' '}
                  × {formatMoney(item.price, currency)}
                  {item.color && (
                      <span className="ml-2 text-indigo-600 dark:text-indigo-400">
                          ({item.color})
                      </span>
                  )}
                  {item.size && (
                      <span className="ml-1 text-slate-700 dark:text-slate-300">
                          [{item.size}]
                      </span>
                  )}
              </p>
          </div>

          <div className="text-right">
              <span className="text-xs font-black text-slate-900 dark:text-white">
                  ${(Number(item.price) * item.quantity).toFixed(2)}
              </span>
          </div>
      </div>
    );
}
