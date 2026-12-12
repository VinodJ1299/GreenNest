import axios from 'axios';

/**
 * Shared Axios instance for communicating with the GreenNest backend API.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5001/api',
  withCredentials: true,
});

export default api;
