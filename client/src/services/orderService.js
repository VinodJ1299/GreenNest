import api from './api';

export const placeOrder = async (payload, idempotencyKey) => {
  const response = await api.post('/orders', payload, {
    headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
  });
  return response.data;
};

export const fetchMyOrders = async () => {
  const response = await api.get('/orders/my-orders');
  return response.data;
};

export const fetchOrderById = async (orderId) => {
  const response = await api.get(`/orders/${orderId}`);
  return response.data;
};

export const cancelMyOrder = async (orderId) => {
  const response = await api.patch(`/orders/${orderId}/cancel`);
  return response.data;
};

export const fetchVendorOrders = async () => {
  const response = await api.get('/vendor/orders');
  return response.data;
};

export const updateVendorOrderStatus = async (orderId, status) => {
  const response = await api.patch(`/vendor/orders/${orderId}/status`, {
    status,
  });
  return response.data;
};

export const fetchAdminOrders = async (status = '') => {
  const params = status ? { status } : {};
  const response = await api.get('/dashboard/admin/orders', { params });
  return response.data;
};
