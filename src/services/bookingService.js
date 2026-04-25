import apiClient from './apiClient';
import { mockApi } from '../mocks/mockApi';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

export const bookingService = {
  createBooking: async (data) => {
    try {
      const response = USE_MOCK 
        ? await mockApi.bookings.create(data)
        : await apiClient.post('/bookings', data);
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || error.message;
    }
  },

  getBookingById: async (id) => {
    try {
      const response = USE_MOCK 
        ? await mockApi.bookings.getById(id)
        : await apiClient.get(`/bookings/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || error.message;
    }
  },

  getMyBookings: async (userId) => {
    try {
      const response = USE_MOCK 
        ? await mockApi.bookings.getMyBookings(userId)
        : await apiClient.get(`/bookings/user/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || error.message;
    }
  }
};
