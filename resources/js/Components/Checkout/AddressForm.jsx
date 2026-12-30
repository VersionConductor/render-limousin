import AddressFields from './AddressFields';
import Button from './ui/Button';
import { theme } from './theme';

export default function AddressForm({ value, onChange, onSubmit, saving, showSave, lists }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="space-y-4"
    >
      <AddressFields value={value} onChange={onChange} {...lists} />

      <div className="flex items-center justify-between gap-3">
        <label className={`flex cursor-pointer items-center gap-2 text-sm ${theme.body}`}>
          <input
            type="checkbox"
            checked={value.is_default}
            onChange={(e) => onChange({ ...value, is_default: e.target.checked })}
            className="h-4 w-4 cursor-pointer rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-[#0E1427]"
          />
          Use as my default address
        </label>
        {showSave && (
          <Button type="submit" loading={saving}>
            Save address
          </Button>
        )}
      </div>
    </form>
  );
}
