import api from './api';

// Customer bookings
export const createBooking = async (payload) => {
  const response = await api.post('/bookings', payload);
  return response.data;
};

export const fetchMyBookings = async () => {
  const response = await api.get('/bookings/my-bookings');
  return response.data;
};

export const fetchBookingById = async (id) => {
  const response = await api.get(`/bookings/${id}`);
  return response.data;
};

export const cancelMyBooking = async (id) => {
  const response = await api.patch(`/bookings/${id}/cancel`);
  return response.data;
};

// Gardener bookings
export const fetchGardenerBookings = async () => {
  const response = await api.get('/gardener/bookings');
  return response.data;
};

export const updateGardenerBookingStatus = async (id, status) => {
  const response = await api.patch(`/gardener/bookings/${id}/status`, {
    status,
  });
  return response.data;
};

// Admin bookings
export const fetchAdminBookings = async (status = '') => {
  const params = status ? { status } : {};
  const response = await api.get('/dashboard/admin/bookings', { params });
  return response.data;
};
