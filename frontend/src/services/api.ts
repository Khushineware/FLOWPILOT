import axios from 'axios';

const BASE_URL = localStorage.getItem('fp_api_url') || import.meta.env.VITE_API_URL || '/api';

const api = axios.create({ baseURL: BASE_URL });

export const getShipments = () => api.get('/shipments').then(r => r.data);
export const getShipment = (id: string) => api.get(`/shipments/${id}`).then(r => r.data);
export const getStats = () => api.get('/stats').then(r => r.data);
export const getAlerts = () => api.get('/alerts').then(r => r.data);
export const getRoutes = (id: string, distance: number, vehicle: string) =>
  api.get(`/routes/${id}`, { params: { distance_km: distance, vehicle } }).then(r => r.data);

export const predictDelay = (payload: {
  source: string; destination: string; distance_km: number;
  vehicle?: string; weather?: string; traffic?: string;
}) => api.post('/predict-delay', payload).then(r => r.data);

export const estimateCarbon = (payload: {
  distance_km: number; vehicle: string; load_factor?: number;
}) => api.post('/carbon', payload).then(r => r.data);

export const createShipment = (payload: {
  source: string; destination: string; vehicle: string; driver: string;
}) => api.post('/shipments', payload).then(r => r.data);

export const updateShipmentStatus = (id: string, updates: {
  status?: string; driver?: string; delay_probability?: number; risk?: string;
}) => api.put(`/shipments/${id}`, updates).then(r => r.data);

export const deleteShipment = (id: string) =>
  api.delete(`/shipments/${id}`).then(r => r.data);

export const getConfig = () => api.get('/config').then(r => r.data);

export const saveConfig = (payload: {
  openweather_key: string; twilio_token: string; twilio_sid: string;
}) => api.post('/config', payload).then(r => r.data);

export default api;
