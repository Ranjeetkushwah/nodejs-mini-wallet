import api from '../utils/axios';

export const walletApi = {
  async createWallet(userId) {
    try {
      const response = await api.post('/wallets', { userId });
      return response.data;
    } catch (error) {
      console.log("error", error)
      throw error;
    }
  },

  async creditWallet(userId, amount, referenceId) {
    try {
      const response = await api.post(`/wallets/${userId}/credit`, { amount, referenceId });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  async debitWallet(userId, amount, referenceId) {
    try {
      const response = await api.post(`/wallets/${userId}/debit`, { amount, referenceId });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  async getWalletDetails(userId) {
    try {
      const response = await api.get(`/wallets/${userId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

