import { apiClient } from './api';

export const friendService = {
  async getFriends() {
    try {
      const response = await apiClient.get('/friends');
      return { data: response.friends, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  async searchUsers(searchTerm) {
    try {
      const response = await apiClient.get(`/friends/search?q=${encodeURIComponent(searchTerm)}`);
      return { data: response.users, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  async sendFriendRequest(userId) {
    try {
      const response = await apiClient.post('/friends/request', {
        user_id: userId
      });
      return { data: response.friendship, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  async acceptFriendRequest(friendshipId) {
    try {
      const response = await apiClient.put(`/friends/request/${friendshipId}`, {
        action: 'accept'
      });
      return { data: response.friendship, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  async rejectFriendRequest(friendshipId) {
    try {
      const response = await apiClient.put(`/friends/request/${friendshipId}`, {
        action: 'reject'
      });
      return { data: response.friendship, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  async removeFriend(friendshipId) {
    try {
      await apiClient.delete(`/friends/${friendshipId}`);
      return { error: null };
    } catch (error) {
      return { error };
    }
  }
};