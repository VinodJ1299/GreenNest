import api from './api';

/**
 * Checks backend API health status via GET /api/health.
 */
export const checkApiHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};
