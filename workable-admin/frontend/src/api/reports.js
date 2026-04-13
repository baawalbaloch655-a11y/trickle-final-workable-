import { apiClient } from './axios';

export const reportsApi = {
  getDashboard: async () => {
    const { data } = await apiClient.get('/reports/dashboard');
    return data;
  },
  getHiring: async () => {
    const { data } = await apiClient.get('/reports/hiring');
    return data;
  },
  getEmployees: async () => {
    const { data } = await apiClient.get('/reports/employees');
    return data;
  },
  getTimeOff: async () => {
    const { data } = await apiClient.get('/reports/time-off');
    return data;
  }
};
