import api from './api';

/**
 * Fetches public active products from approved vendors with optional filters & pagination.
 */
export const fetchPublicProducts = async (params = {}) => {
  const response = await api.get('/products', { params });
  return response.data;
};

/**
 * Fetches public details for a single product by ID.
 */
export const fetchProductById = async (id) => {
  const response = await api.get(`/products/${id}`);
  return response.data;
};

/**
 * Fetches product categories and active product counts.
 */
export const fetchProductCategories = async () => {
  const response = await api.get('/products/categories');
  return response.data;
};
