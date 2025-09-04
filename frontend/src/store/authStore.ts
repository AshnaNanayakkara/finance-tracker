import { create } from 'zustand';
import { post } from '../pages/services/api';

interface User {
  id: string;
  name?: string;
  username: string;
  email: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { email: string; password: string; username: string; name?: string }) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem('token'),
  isLoading: false,
  isAuthenticated: !!localStorage.getItem('token'),

  // 🔑 Login
  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const res = await post('/auth/login', { email, password });
      localStorage.setItem('token', res.token);
      set({ user: res.user, token: res.token, isAuthenticated: true, isLoading: false });
    } catch (err) {
      set({ isLoading: false, isAuthenticated: false });
      throw err;
    }
  },

  // 📝 Register
  register: async ({ email, password, username, name = '' }) => {
    set({ isLoading: true });
    try {
      const res = await post('/auth/register', { email, password, username, name });
      localStorage.setItem('token', res.token);
      set({ user: res.user, token: res.token, isAuthenticated: true, isLoading: false });
    } catch (err) {
      set({ isLoading: false, isAuthenticated: false });
      throw err;
    }
  },

  // 🚪 Logout
  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null, isAuthenticated: false });
  },
}));
