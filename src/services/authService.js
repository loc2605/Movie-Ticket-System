import apiClient from './apiClient';
import { mockApi } from '../mocks/mockApi';
import { storage } from '../utils/storage';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

export const authService = {
  login: async (credentials) => {
    try {
      const response = USE_MOCK 
        ? await mockApi.auth.login(credentials)
        : await apiClient.post('/auth/login', credentials);
        
      if (response.data.user) {
        storage.set('currentUser', {
          ...response.data.user,
          token: response.data.token
        });
        window.dispatchEvent(new Event('auth_changed'));
      }
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || error.message;
    }
  },

  register: async (userData) => {
    try {
      const response = USE_MOCK 
        ? await mockApi.auth.register(userData)
        : await apiClient.post('/auth/register', userData);
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || error.message;
    }
  },

  logout: () => {
    storage.remove('currentUser');
    window.dispatchEvent(new Event('auth_changed'));
  },

  getCurrentUser: () => {
    return storage.get('currentUser');
  }
};
