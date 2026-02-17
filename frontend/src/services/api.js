import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || '';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

export const fetchHospitals = (lat, lon) => {
  const params = lat != null && lon != null ? { latitude: lat, longitude: lon } : {};
  return api.get('/api/hospitals', { params });
};

export const fetchHospitalById = (id) => api.get(`/api/hospitals/${id}`);

export const createReservation = (hospitalId, userName, phone) =>
  api.post('/api/reservations', {
    hospital_id: hospitalId,
    user_name: userName,
    phone,
  });

export const adminLogin = (username, password) =>
  api.post('/api/admin/login', { username, password });

export const addHospital = (token, data) =>
  api.post('/api/admin/hospitals', data, {
    headers: { Authorization: `Bearer ${token}` },
  });

export const updateHospital = (token, id, data) =>
  api.put(`/api/admin/hospitals/${id}`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });

export const fetchAnalytics = (token) =>
  api.get('/api/admin/analytics', {
    headers: { Authorization: `Bearer ${token}` },
  });

export default api;
