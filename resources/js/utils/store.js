let countries = [];
let currency = { code: 'USD', rate: 1 };

export function setStore(list = []) {
    countries = list;
    let saved = null;
    try { saved = localStorage.getItem('currency'); } catch {}
    const match = list.find((c) => c.currency_code === saved);
    if (match) currency = { code: match.currency_code, rate: Number(match.exchange_rate) };
}

export const getStoreCountries = () => countries;
export const getCurrency = () => currency;

export function chooseCurrency(code) {
    try { localStorage.setItem('currency', code); } catch {}
    window.location.reload();
}
