import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const login = (email, password) => {
  const form = new FormData();
  form.append('username', email);
  form.append('password', password);
  return api.post('/auth/login', form);
};

export const getCompanies = () => api.get('/companies/');
export const analyzeAll = () => api.post('/companies/analyze-all');
export const analyzeOne = (id) => api.post(`/companies/${id}/analyze`);
export const getAlerts = (status) => api.get('/alerts/', { params: status ? { status } : {} });
export const getAlertStats = () => api.get('/alerts/stats');
export const updateAlertStatus = (id, status) => api.patch(`/alerts/${id}/status`, null, { params: { status } });
export const getMe = () => api.get('/auth/me');

export default api;
