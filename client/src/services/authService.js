import api from './api';

/**
 * Registers a new customer account.
 */
export const registerUser = async (payload) => {
  const response = await api.post('/auth/register', payload);
  return response.data;
};

/**
 * Logs in an existing user with email and password.
 */
export const loginUser = async (payload) => {
  const response = await api.post('/auth/login', payload);
  return response.data;
};

/**
 * Logs out the currently authenticated user and clears the HTTP-only cookie.
 */
export const logoutUser = async () => {
  const response = await api.post('/auth/logout');
  return response.data;
};

/**
 * Fetches the currently authenticated user's profile.
 */
export const getCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

/**
 * Changes the authenticated user's password.
 */
export const changePassword = async (payload) => {
  const response = await api.patch('/auth/change-password', payload);
  return response.data;
};
