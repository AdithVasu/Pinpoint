import { apiClient } from './api';

export const messageService = {
  async getMessages(friendId, page = 1, limit = 50) {
    try {
      const response = await apiClient.get(`/messages/${friendId}?page=${page}&limit=${limit}`);
      return { data: response.messages, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  async sendMessage(receiverId, content) {
    try {
      const response = await apiClient.post('/messages', {
        receiver_id: receiverId,
        content
      });
      return { data: response.data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  async getConversations() {
    try {
      const response = await apiClient.get('/messages');
      return { data: response.conversations, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }
};