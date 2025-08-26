import { apiClient } from './api';

export const eventService = {
  async getEvents() {
    try {
      const response = await apiClient.get('/events');
      return { data: response.events, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  async getMyEvents() {
    try {
      const response = await apiClient.get('/events/my-events');
      return { data: response.events, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  async getAttendingEvents() {
    try {
      const response = await apiClient.get('/events/attending');
      return { data: response.events, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  async createEvent(eventData) {
    try {
      const response = await apiClient.post('/events', eventData);
      return { data: response.event, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  async updateEvent(eventId, eventData) {
    try {
      const response = await apiClient.put(`/events/${eventId}`, eventData);
      return { data: response.event, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  async deleteEvent(eventId) {
    try {
      await apiClient.delete(`/events/${eventId}`);
      return { error: null };
    } catch (error) {
      return { error };
    }
  },

  async joinEvent(eventId) {
    try {
      await apiClient.post(`/events/${eventId}/join`);
      return { error: null };
    } catch (error) {
      return { error };
    }
  },

  async leaveEvent(eventId) {
    try {
      await apiClient.delete(`/events/${eventId}/leave`);
      return { error: null };
    } catch (error) {
      return { error };
    }
  }
};