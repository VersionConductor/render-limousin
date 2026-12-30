import { chooseCurrency, getCurrency, getStoreCountries } from '@/utils/store';

export default function CurrencyDropdown() {
    const codes = [...new Set(['USD', ...getStoreCountries().map((c) => c.currency_code)])];

    return (
        <select aria-label="Currency" value={getCurrency().code} onChange={(e) => chooseCurrency(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-[#131B35] dark:text-slate-200">
            {codes.map((code) => <option key={code} value={code}>{code}</option>)}
        </select>
    );
}
