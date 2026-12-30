import { Edit2 } from 'lucide-react';
import { getCountryName } from '@/utils/countries';
import ChoiceCard from './ui/ChoiceCard';
import { theme } from './theme';

export default function AddressCard({ address, selected, onSelect, onEdit }) {
  const place = [address.city, address.state_province, address.zip_code].filter(Boolean).join(', ');

  return (
    <ChoiceCard
      selected={selected}
      onSelect={onSelect}
      trailing={
        <button
          type="button"
          title="Edit address"
          aria-label="Edit address"
          onClick={(e) => {
            e.stopPropagation();
            onEdit();
          }}
          className={`cursor-pointer rounded-lg p-1.5 transition hover:bg-slate-200 dark:hover:bg-slate-700 ${theme.muted}`}
        >
          <Edit2 className="h-4 w-4" />
        </button>
      }
    >
      <div className="flex items-center gap-2">
        <span className={`text-sm font-semibold ${theme.strong}`}>{address.address_line}</span>
        {address.is_default && <span className={theme.badge}>Default</span>}
      </div>
      <p className={`mt-0.5 text-sm capitalize ${theme.body}`}>{place}</p>
      <p className={`text-xs ${theme.muted}`}>
        {getCountryName(address.country || 'BD')} · {address.phone}
      </p>
    </ChoiceCard>
  );
}
