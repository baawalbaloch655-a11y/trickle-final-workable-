import { apiClient } from './axios';

export const getTimeOffRequests = (params) =>
  apiClient.get('/time-off', { params }).then(r => r.data);

export const getTimeOffRequest = (id) =>
  apiClient.get(`/time-off/${id}`).then(r => r.data);

export const createTimeOffRequest = (data) =>
  apiClient.post('/time-off', data).then(r => r.data);

export const updateTimeOffRequest = (id, data) =>
  apiClient.put(`/time-off/${id}`, data).then(r => r.data);

export const approveTimeOff = (id, data) =>
  apiClient.patch(`/time-off/${id}/approve`, data).then(r => r.data);

export const rejectTimeOff = (id, data) =>
  apiClient.patch(`/time-off/${id}/reject`, data).then(r => r.data);

export const revokeTimeOff = (id, data) =>
  apiClient.patch(`/time-off/${id}/revoke`, data).then(r => r.data);

export const reopenTimeOff = (id, data) =>
  apiClient.patch(`/time-off/${id}/reopen`, data).then(r => r.data);

export const cancelTimeOff = (id, data) =>
  apiClient.patch(`/time-off/${id}/cancel`, data).then(r => r.data);

export const getTimeOffAudit = (id) =>
  apiClient.get(`/time-off/${id}/audit`).then(r => r.data);

export const getEmployeeTimeOffSummary = (employeeId) =>
  apiClient.get(`/time-off/employee/${employeeId}/summary`).then(r => r.data);

export const getSuspiciousTimeOff = () =>
  apiClient.get('/time-off/suspicious').then(r => r.data);

export const getEmployees = () =>
  apiClient.get('/employees', { params: { per_page: 200 } }).then(r => r.data);
