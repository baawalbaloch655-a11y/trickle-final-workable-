import { create } from 'zustand';

const getInitialAuth = () => {
  const token = localStorage.getItem('auth_token');
  const userStr = localStorage.getItem('auth_user');
  const companyStr = localStorage.getItem('auth_company');

  try {
    if (token && userStr) {
      return {
        token,
        user: JSON.parse(userStr),
        company: companyStr ? JSON.parse(companyStr) : null,
        isAuthenticated: true,
      };
    }
  } catch (e) {
    console.error('Failed to parse auth from storage', e);
  }
  return { user: null, token: null, company: null, isAuthenticated: false };
};

export const useAuthStore = create((set) => ({
  ...getInitialAuth(),

  setAuth: (user, token, company) => {
    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(user));
    localStorage.setItem('auth_company', JSON.stringify(company));
    set({ user, token, company, isAuthenticated: true });
  },

  clearAuth: () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    localStorage.removeItem('auth_company');
    set({ user: null, token: null, company: null, isAuthenticated: false });
  },

  loadFromStorage: () => {
    const auth = getInitialAuth();
    set(auth);
  },
}));
