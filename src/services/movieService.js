import apiClient from './apiClient';
import { mockApi } from '../mocks/mockApi';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

export const movieService = {
  getMovies: async () => {
    try {
      const response = USE_MOCK 
        ? await mockApi.movies.getAll()
        : await apiClient.get('/movies');
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || error.message;
    }
  },

  getMovieById: async (id) => {
    try {
      const response = USE_MOCK 
        ? await mockApi.movies.getById(id)
        : await apiClient.get(`/movies/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || error.message;
    }
  },

  createMovie: async (data) => {
    try {
      const response = USE_MOCK 
        ? await mockApi.movies.create(data)
        : await apiClient.post('/movies', data);
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || error.message;
    }
  },

  updateMovie: async (id, data) => {
    try {
      const response = USE_MOCK 
        ? await mockApi.movies.update(id, data)
        : await apiClient.put(`/movies/${id}`, data);
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || error.message;
    }
  },

  deleteMovie: async (id) => {
    try {
      const response = USE_MOCK 
        ? await mockApi.movies.delete(id)
        : await apiClient.delete(`/movies/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || error.message;
    }
  }
};
