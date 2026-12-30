import { X } from 'lucide-react';
import { useEffect } from 'react';
import AddressFields from './AddressFields';
import Button from './ui/Button';
import { theme } from './theme';

export default function EditAddressModal({ address, onChange, onClose, onSave, saving, lists }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!address) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Edit address"
        className={`relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-2xl p-6 shadow-2xl sm:rounded-2xl ${theme.card}`}
      >
        <button type="button" onClick={onClose} aria-label="Close" className={`absolute right-4 top-4 cursor-pointer rounded-lg p-1.5 ${theme.muted} hover:bg-slate-100 dark:hover:bg-slate-800`}>
          <X className="h-5 w-5" />
        </button>
        <h3 className={`mb-4 ${theme.cardTitle}`}>Edit address</h3>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave();
          }}
          className="space-y-5"
        >
          <AddressFields value={address} onChange={onChange} {...lists} />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
