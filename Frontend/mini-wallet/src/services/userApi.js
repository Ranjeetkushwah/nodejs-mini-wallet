import api from '../utils/axios';

export const userApi = {
  async createUser(userId, email, name) {
    try {
      const response = await api.post('/users', { userId, email, name });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  async getUser(userId) {
    try {
      const response = await api.get(`/users/${userId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  async getAllUsers() {
    try {
      const response = await api.get('/users');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};
