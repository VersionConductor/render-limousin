import { getStoreCountries } from './store';

const CODES = 'AE AR AT AU BD BE BR CA CH CL CN CO CZ DE DK EG ES FI FR GB GR HK HU ID IE IL IN IT JP KE KR LK MX MY NG NL NO NP NZ PH PK PL PT QA RO SA SE SG TH TR TW UA US VN ZA'.split(' ');

export function getCountryName(code) {
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}

/** Use the list sent by the backend ([{ value, label }]) or fall back to a built-in one. */
export function getCountries(provided = []) {
  const store = getStoreCountries();
  if (store.length) return store.map((c) => ({ value: c.code, label: c.name }));
  if (provided.length) return provided;
  return CODES.map((code) => ({ value: code, label: getCountryName(code) })).sort((a, b) =>
    a.label.localeCompare(b.label)
  );
}

