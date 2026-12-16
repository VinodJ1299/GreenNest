import api from './api';

export const fetchAddresses = async () => {
  const response = await api.get('/addresses');
  return response.data;
};

export const createAddress = async (payload) => {
  const response = await api.post('/addresses', payload);
  return response.data;
};

export const updateAddress = async (id, payload) => {
  const response = await api.patch(`/addresses/${id}`, payload);
  return response.data;
};

export const setDefaultAddress = async (id) => {
  const response = await api.patch(`/addresses/${id}/default`);
  return response.data;
};

export const deleteAddress = async (id) => {
  const response = await api.delete(`/addresses/${id}`);
  return response.data;
};
