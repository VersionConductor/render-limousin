import { changeCountry } from '@/utils/address';
import Field from './ui/Field';
import Input from './ui/Input';
import Select from './ui/Select';

/** Shared by the "new address" form and the edit modal. */
export default function AddressFields({ value, onChange, countries }) {
  const set = (patch) => onChange({ ...value, ...patch });
  const countryOptions = [{ value: '', label: 'Select a country' }, ...countries];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field label="Country" required className="sm:col-span-2">
        <Select
          required
          autoComplete="country"
          options={countryOptions}
          value={value.country || ''}
          onChange={(e) => onChange(changeCountry(value, e.target.value))}
        />
      </Field>

      <Field label="Street address" required className="sm:col-span-2">
        <Input
          required
          autoComplete="street-address"
          value={value.address_line}
          onChange={(e) => set({ address_line: e.target.value })}
          placeholder="House, street, apartment"
        />
      </Field>

      <Field label="City" required className="sm:col-span-2">
        <Input
          required
          autoComplete="address-level2"
          value={value.city}
          onChange={(e) => set({ city: e.target.value })}
          placeholder="City"
        />
      </Field>

      <Field label="State / Division" required className="sm:col-span-2">
        <Input
          required
          autoComplete="address-level1"
          value={value.state_province || ''}
          onChange={(e) => set({ state_province: e.target.value })}
        />
      </Field>

      <Field label="Postal code">
        <Input
          autoComplete="postal-code"
          value={value.zip_code}
          onChange={(e) => set({ zip_code: e.target.value })}
        />
      </Field>

      <Field label="Phone" required>
        <Input
          required
          type="tel"
          autoComplete="tel"
          value={value.phone}
          onChange={(e) => set({ phone: e.target.value })}
          placeholder="Include country code"
        />
      </Field>
    </div>
  );
}
