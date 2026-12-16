import api from './api';

export const fetchProductReviews = async (productId) => {
  const response = await api.get(`/reviews/products/${productId}`);
  return response.data;
};

export const fetchServiceReviews = async (serviceId) => {
  const response = await api.get(`/reviews/services/${serviceId}`);
  return response.data;
};

export const checkReviewEligibility = async (type, targetId) => {
  const response = await api.get('/reviews/eligibility', {
    params: { type, targetId },
  });
  return response.data;
};

export const submitProductReview = async (payload) => {
  const response = await api.post('/reviews/products', payload);
  return response.data;
};

export const submitServiceReview = async (payload) => {
  const response = await api.post('/reviews/services', payload);
  return response.data;
};

export const fetchMyReviews = async () => {
  const response = await api.get('/reviews/my-reviews');
  return response.data;
};

export const updateMyReview = async (id, payload) => {
  const response = await api.patch(`/reviews/${id}`, payload);
  return response.data;
};

export const deleteMyReview = async (id) => {
  const response = await api.delete(`/reviews/${id}`);
  return response.data;
};

export const fetchAdminReviews = async (params = {}) => {
  const response = await api.get('/reviews/admin', { params });
  return response.data;
};

export const moderateAdminReview = async (id, payload) => {
  const response = await api.patch(`/reviews/admin/${id}/moderation`, payload);
  return response.data;
};

export const deleteAdminReview = async (id) => {
  const response = await api.delete(`/reviews/admin/${id}`);
  return response.data;
};
