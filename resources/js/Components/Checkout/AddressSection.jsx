import { MapPin, Plus } from 'lucide-react';
import AddressCard from './AddressCard';
import AddressForm from './AddressForm';
import Button from './ui/Button';
import Card from './ui/Card';

export default function AddressSection({ book, lists }) {
  const hasSaved = book.addresses.length > 0;

  const toggle = hasSaved && (
    <Button variant="ghost" className="!px-0 !py-0" onClick={() => book.setIsAdding(!book.isAdding)}>
      {book.isAdding ? <MapPin className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
      {book.isAdding ? 'Use saved address' : 'Add new address'}
    </Button>
  );

  return (
    <Card title="Delivery address" subtitle="Where should we send your order?" action={toggle}>
      {book.isAdding ? (
        <AddressForm
          value={book.draft}
          onChange={book.setDraft}
          onSubmit={book.saveNew}
          saving={book.saving}
          showSave={hasSaved}
          lists={lists}
        />
      ) : (
        <div role="radiogroup" aria-label="Saved addresses" className="space-y-3">
          {book.addresses.map((address) => (
            <AddressCard
              key={address.id}
              address={address}
              selected={book.selectedId === address.id}
              onSelect={() => book.setSelectedId(address.id)}
              onEdit={() => book.setEditing(address)}
            />
          ))}
        </div>
      )}
    </Card>
  );
}
