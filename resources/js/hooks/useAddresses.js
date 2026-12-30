import { apiRequest } from '@/services/api';
import { toast } from '@/utils/sweetalert';
import { emptyAddress, validateAddress } from '@/utils/address';
import { useMemo, useState } from 'react';

export default function useAddresses({ initial = [], defaultId = null, onError }) {
  const [addresses, setAddresses] = useState(initial);
  const [selectedId, setSelectedId] = useState(defaultId ?? initial[0]?.id ?? null);
  const [isAdding, setIsAdding] = useState(initial.length === 0);
  const [draft, setDraft] = useState(() => emptyAddress(initial.length === 0));
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [revision, setRevision] = useState(0);

  const selected = useMemo(() => addresses.find((a) => a.id === selectedId) ?? null, [addresses, selectedId]);
  const country = isAdding ? (draft.country || '') : (selected?.country || selected?.country_code || '');

  // Recalculate shipping whenever the selected country changes
  const shippingKey = isAdding
    ? `new:${draft.country || ''}:${draft.state_province || ''}`
    : `saved:${selectedId}:${revision}`;

  const fail = (err, fallback) => {
    const message = err.message || fallback;
    onError?.(message);
    toast.error(message);
  };

  const saveNew = async () => {
    const problem = validateAddress(draft);
    if (problem) return onError?.(problem);

    setSaving(true);
    onError?.(null);
    try {
      const data = await apiRequest('/addresses', { method: 'POST', body: JSON.stringify(draft) });
      setAddresses(data.addresses);
      setSelectedId(data.address.id);
      setIsAdding(false);
      setDraft(emptyAddress(false));
      toast.success('Address saved.');
    } catch (err) {
      fail(err, 'Could not save the address.');
    } finally {
      setSaving(false);
    }
  };

  const saveEdit = async () => {
    const problem = validateAddress(editing);
    if (problem) return onError?.(problem);

    setSaving(true);
    onError?.(null);
    try {
      const data = await apiRequest(`/addresses/${editing.id}`, { method: 'PATCH', body: JSON.stringify(editing) });
      setAddresses(data.addresses);
      if (editing.id === selectedId) setRevision((r) => r + 1);
      setEditing(null);
      toast.success('Address updated.');
    } catch (err) {
      fail(err, 'Could not update the address.');
    } finally {
      setSaving(false);
    }
  };

  /** The address part of the order payload, or throws a readable error. */
  const getOrderAddress = () => {
    if (isAdding) {
      const problem = validateAddress(draft);
      if (problem) throw new Error(problem);
      return { address_id: null, new_address: draft, country: draft.country };
    }
    if (!selectedId) throw new Error('Select a delivery address or add a new one.');
    return { address_id: selectedId, new_address: null, country };
  };

  return {
    addresses, selectedId, setSelectedId, isAdding, setIsAdding,
    draft, setDraft, editing, setEditing, saving,
    country, shippingKey, saveNew, saveEdit, getOrderAddress,
  };
}
