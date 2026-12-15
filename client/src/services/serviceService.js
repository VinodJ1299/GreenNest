import api from './api';

// Public services
export const fetchPublicServices = async (params = {}) => {
  const response = await api.get('/services', { params });
  return response.data;
};

export const fetchServiceById = async (id) => {
  const response = await api.get(`/services/${id}`);
  return response.data;
};

export const fetchServiceCategories = async () => {
  const response = await api.get('/services/categories');
  return response.data;
};

// Gardener service management
export const fetchMyGardenerServices = async () => {
  const response = await api.get('/gardener/services');
  return response.data;
};

export const createGardenerService = async (payload) => {
  const response = await api.post('/gardener/services', payload);
  return response.data;
};

export const updateGardenerService = async (id, payload) => {
  const response = await api.patch(`/gardener/services/${id}`, payload);
  return response.data;
};

export const deactivateGardenerService = async (id) => {
  const response = await api.delete(`/gardener/services/${id}`);
  return response.data;
};
