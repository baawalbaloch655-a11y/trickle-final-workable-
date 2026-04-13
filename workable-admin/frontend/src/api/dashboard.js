import { apiClient } from './axios';

export const getDashboard = () =>
  apiClient.get('/dashboard').then(r => r.data);

export const approveTimeOff = (id) =>
  apiClient.patch(`/time-off/${id}/approve`).then(r => r.data);

export const rejectTimeOff = (id, reason) =>
  apiClient.patch(`/time-off/${id}/reject`, { rejection_reason: reason }).then(r => r.data);
