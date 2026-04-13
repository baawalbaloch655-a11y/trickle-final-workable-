import { apiClient } from './axios';

export const notificationsApi = {
  getNotifications: async () => {
    const { data } = await apiClient.get('/notifications');
    return data;
  },
  markAsRead: async (id) => {
    const { data } = await apiClient.patch(`/notifications/${id}/read`);
    return data;
  },
  markAllAsRead: async () => {
    const { data } = await apiClient.post('/notifications/read-all');
    return data;
  }
};
