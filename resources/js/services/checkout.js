import { apiRequest } from './api';

export const placeOrder = (payload) =>
  apiRequest('/checkout/place-order', { method: 'POST', body: JSON.stringify(payload) });
