import { apiRequest } from '@/services/api';

// Adjust these three routes to match your cart / wishlist routes.
export const updateCartItem = (id, quantity) =>
  apiRequest(`/cart/items/${id}`, { method: 'PATCH', body: JSON.stringify({ quantity }) });

export const removeCartItem = (id) => apiRequest(`/cart/items/${id}`, { method: 'DELETE' });

export const toggleWishlist = (productId) =>
  apiRequest('/wishlist/toggle', { method: 'POST', body: JSON.stringify({ product_id: productId }) });
