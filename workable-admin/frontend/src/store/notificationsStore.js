import { create } from 'zustand';

export const useNotificationsStore = create((set) => ({
  notifications: [],
  unreadCount: 0,
  
  setNotifications: (notifications, unreadCount) => set({ notifications, unreadCount }),
  
  addNotification: (notification) => set((state) => ({
    notifications: [notification, ...state.notifications],
    unreadCount: state.unreadCount + 1
  })),
  
  markRead: (id) => set((state) => {
    const updated = state.notifications.map(n => 
      n.id === id ? { ...n, read_at: new Date().toISOString() } : n
    );
    return { 
      notifications: updated, 
      unreadCount: Math.max(0, state.unreadCount - 1) 
    };
  }),
  
  markAllRead: () => set((state) => ({
    notifications: state.notifications.map(n => ({ ...n, read_at: new Date().toISOString() })),
    unreadCount: 0
  })),
}));
