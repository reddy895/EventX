import axios from 'axios';
import { toast } from 'react-hot-toast';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message || 'Network error occurred. Please try again.';

    if (status === 401) {
      const isAuthPath = window.location.pathname.includes('/login') || window.location.pathname === '/';
      if (!isAuthPath) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        toast.error('Session expired. Please sign in again.');
      }
    } else if (status >= 400 && status < 500) {
      toast.error(message);
    } else if (status >= 500) {
      toast.error('Server encountered an error. Please try again.');
    }
    return Promise.reject(error);
  }
);

export default api;
