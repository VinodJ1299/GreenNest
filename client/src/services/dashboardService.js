import api from './api';

// Customer dashboard
export const fetchCustomerDashboard = async () => {
  const response = await api.get('/dashboard/customer');
  return response.data;
};

export const updateCustomerProfile = async (payload) => {
  const response = await api.patch('/dashboard/customer/profile', payload);
  return response.data;
};

// Vendor dashboard
export const fetchVendorDashboard = async () => {
  const response = await api.get('/dashboard/vendor');
  return response.data;
};

export const createVendorProduct = async (payload) => {
  const response = await api.post('/dashboard/vendor/products', payload);
  return response.data;
};

export const updateVendorProduct = async (productId, payload) => {
  const response = await api.patch(
    `/dashboard/vendor/products/${productId}`,
    payload
  );
  return response.data;
};

export const deleteVendorProduct = async (productId) => {
  const response = await api.delete(`/dashboard/vendor/products/${productId}`);
  return response.data;
};

// Gardener dashboard
export const fetchGardenerDashboard = async () => {
  const response = await api.get('/dashboard/gardener');
  return response.data;
};

export const updateGardenerSettings = async (payload) => {
  const response = await api.patch('/dashboard/gardener/settings', payload);
  return response.data;
};

// Admin dashboard
export const fetchAdminDashboard = async () => {
  const response = await api.get('/dashboard/admin');
  return response.data;
};

export const updateUserApproval = async (userId, isApproved) => {
  const response = await api.patch(`/dashboard/admin/users/${userId}/approval`, {
    isApproved,
  });
  return response.data;
};

export const updateUserStatus = async (userId, isActive) => {
  const response = await api.patch(`/dashboard/admin/users/${userId}/status`, {
    isActive,
  });
  return response.data;
};

export const adminDeleteProduct = async (productId) => {
  const response = await api.delete(`/dashboard/admin/products/${productId}`);
  return response.data;
};
