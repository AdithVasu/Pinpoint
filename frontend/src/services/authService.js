import { apiClient } from './api';

export const authService = {
  async signUp(email, password, userData = {}) {
    try {
      const response = await apiClient.post('/auth/signup', {
        email,
        password,
        userData
      });

      if (response.session?.access_token) {
        apiClient.setToken(response.session.access_token);
        localStorage.setItem('refresh_token', response.session.refresh_token);
      }

      return { data: response, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  async signIn(email, password) {
    try {
      const response = await apiClient.post('/auth/signin', {
        email,
        password
      });

      if (response.session?.access_token) {
        apiClient.setToken(response.session.access_token);
        localStorage.setItem('refresh_token', response.session.refresh_token);
      }

      return { data: response, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  async signOut() {
    try {
      await apiClient.post('/auth/signout');
      apiClient.setToken(null);
      localStorage.removeItem('refresh_token');
      return { error: null };
    } catch (error) {
      // Even if the API call fails, clear local storage
      apiClient.setToken(null);
      localStorage.removeItem('refresh_token');
      return { error };
    }
  },

  async getCurrentUser() {
    try {
      const response = await apiClient.get('/auth/me');
      return { data: response, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  async refreshSession() {
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await apiClient.post('/auth/refresh', {
        refresh_token: refreshToken
      });

      if (response.session?.access_token) {
        apiClient.setToken(response.session.access_token);
        localStorage.setItem('refresh_token', response.session.refresh_token);
      }

      return { data: response, error: null };
    } catch (error) {
      // If refresh fails, clear tokens
      apiClient.setToken(null);
      localStorage.removeItem('refresh_token');
      return { data: null, error };
    }
  },

  // Initialize auth state on app load
  async initializeAuth() {
    const token = localStorage.getItem('access_token');
    if (!token) {
      return { user: null, session: null };
    }

    apiClient.setToken(token);
    
    try {
      const response = await this.getCurrentUser();
      if (response.error) {
        // Try to refresh the session
        const refreshResponse = await this.refreshSession();
        if (refreshResponse.error) {
          return { user: null, session: null };
        }
        
        // Try getting user again with new token
        const userResponse = await this.getCurrentUser();
        if (userResponse.error) {
          return { user: null, session: null };
        }
        
        return {
          user: userResponse.data.user,
          session: { access_token: apiClient.token }
        };
      }
      
      return {
        user: response.data.user,
        session: { access_token: token }
      };
    } catch (error) {
      console.error('Auth initialization failed:', error);
      return { user: null, session: null };
    }
  }
};