import { apiClient } from './axios';

export const employeesApi = {
  getEmployees: async (params) => {
    const { data } = await apiClient.get('/employees', { params });
    return data;
  },
  getEmployee: async (id) => {
    const { data } = await apiClient.get(`/employees/${id}`);
    return data;
  },
  createEmployee: async (employeeData) => {
    const { data } = await apiClient.post('/employees', employeeData);
    return data;
  },
  updateEmployee: async (id, employeeData) => {
    const { data } = await apiClient.put(`/employees/${id}`, employeeData);
    return data;
  },
  getTimeOff: async (id) => {
    const { data } = await apiClient.get(`/employees/${id}/time-off`);
    return data;
  }
};
