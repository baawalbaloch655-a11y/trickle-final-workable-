import { apiClient } from './axios';

export const commonApi = {
  getDepartments: async () => {
    const { data } = await apiClient.get('/departments');
    return data;
  },
  getDepartmentsOrg: async () => {
    const { data } = await apiClient.get('/departments/org');
    return data;
  },
  createDepartment: async (payload) => {
    const { data } = await apiClient.post('/departments', payload);
    return data;
  },
  getLocations: async () => {
    const { data } = await apiClient.get('/locations');
    return data;
  }
};
