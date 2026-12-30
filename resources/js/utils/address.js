import { isValidPhoneNumber } from 'libphonenumber-js';

export const emptyAddress = (isDefault = false, country = '') => ({
  country,
  address_line: '',
  city: '',
  state_province: '',
  zip_code: '',
  phone: '',
  is_default: isDefault,
});

export const changeCountry = (address, country) => ({
  ...address,
  country,
  country_code: country,
  city: '',
  state_province: '',
});

/** Returns an error message, or null when the address is complete. */
export function validateAddress(a) {
  if (!a.country) return 'Choose a country.';
  if (!a.address_line?.trim()) return 'Enter your street address.';
  if (!a.city?.trim()) return 'Enter your city.';
  if (!a.state_province?.trim()) return 'Enter your state or division.';
  if (!a.phone?.trim()) return 'Enter a phone number for the courier.';
  if (!isValidPhoneNumber(a.phone, a.country)) return 'Enter a valid phone number for the selected country.';
  return null;
}
