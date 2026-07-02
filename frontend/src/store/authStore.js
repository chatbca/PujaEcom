import { create } from 'zustand';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  // Load credential on application boot
  checkAuth: () => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    const userJson = localStorage.getItem('user') || sessionStorage.getItem('user');
    
    if (token && userJson) {
      try {
        const user = JSON.parse(userJson);
        set({ token, user, isAuthenticated: true, isLoading: false });
      } catch (e) {
        get().logout();
      }
    } else {
      set({ isLoading: false });
    }
  },

  login: async (email, password, rememberMe = false) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axios.post(`${API_URL}/auth/login`, { email, password });
      
      const { token, data } = response.data;
      const { user } = data;

      // Verify user has admin access
      if (user.role !== 'ADMIN') {
        throw new Error('Access denied. You do not have administrator permissions.');
      }

      if (rememberMe) {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
      } else {
        sessionStorage.setItem('token', token);
        sessionStorage.setItem('user', JSON.stringify(user));
      }

      set({ token, user, isAuthenticated: true, isLoading: false });
      return user;
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Login failed';
      set({ isLoading: false, error: message });
      throw new Error(message);
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    set({ token: null, user: null, isAuthenticated: false, error: null });
  },

  updateProfile: (updatedUser) => {
    const isLocal = !!localStorage.getItem('token');
    const userJson = JSON.stringify(updatedUser);
    
    if (isLocal) {
      localStorage.setItem('user', userJson);
    } else {
      sessionStorage.setItem('user', userJson);
    }
    set({ user: updatedUser });
  },
}));
