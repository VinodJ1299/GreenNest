import api from './api';

export const fetchWishlist = async () => {
  const response = await api.get('/wishlist');
  return response.data;
};

export const addWishlistItem = async (productId) => {
  const response = await api.post(`/wishlist/${productId}`);
  return response.data;
};

export const removeWishlistItem = async (productId) => {
  const response = await api.delete(`/wishlist/${productId}`);
  return response.data;
};

export const clearWishlistItems = async () => {
  const response = await api.delete('/wishlist');
  return response.data;
};
