import { apiClient } from './axios';

export const rolesApi = {
  getRoles: async () => {
    const { data } = await apiClient.get('/roles');
    return data;
  },
  getRole: async (id) => {
    const { data } = await apiClient.get(`/roles/${id}`);
    return data;
  },
  createRole: async (roleData) => {
    const { data } = await apiClient.post('/roles', roleData);
    return data;
  },
  updateRole: async (id, roleData) => {
    const { data } = await apiClient.put(`/roles/${id}`, roleData);
    return data;
  },
  deleteRole: async (id) => {
    const { data } = await apiClient.delete(`/roles/${id}`);
    return data;
  }
};
