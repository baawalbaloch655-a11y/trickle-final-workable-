import { apiClient } from './axios';

export const usersApi = {
  getUsers: async (params) => {
    const { data } = await apiClient.get('/users', { params });
    return data;
  },
  getUser: async (id) => {
    const { data } = await apiClient.get(`/users/${id}`);
    return data;
  },
  createUser: async (userData) => {
    const { data } = await apiClient.post('/users', userData);
    return data;
  },
  updateUser: async (id, userData) => {
    const { data } = await apiClient.put(`/users/${id}`, userData);
    return data;
  },
  deactivateUser: async (id) => {
    const { data } = await apiClient.delete(`/users/${id}`);
    return data;
  },
  resetPassword: async (id, password = null) => {
    const payload = password ? { password } : {};
    const { data } = await apiClient.post(`/users/${id}/reset-password`, payload);
    return data;
  },
  saveNotes: async (id, notes) => {
    const { data } = await apiClient.post(`/users/${id}/notes`, { admin_notes: notes });
    return data;
  },
  revokeSession: async (id, tokenId) => {
    const { data } = await apiClient.post(`/users/${id}/revoke-session/${tokenId}`);
    return data;
  },
  revokeAllSessions: async (id) => {
    const { data } = await apiClient.post(`/users/${id}/revoke-all-sessions`);
    return data;
  }
};
