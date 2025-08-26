const { supabaseClient } = require('../config/database');

const authService = {
  async signUp(email, password, userData = {}) {
    const redirectUrl = `${process.env.FRONTEND_URL}/`;
    
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: userData
      }
    });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  },

  async signIn(email, password) {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      const errorObj = new Error(error.message);
      errorObj.status = 401;
      throw errorObj;
    }

    return data;
  },

  async signOut() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
      throw new Error(error.message);
    }
  },

  async refreshSession(refreshToken) {
    const { data, error } = await supabaseClient.auth.refreshSession({
      refresh_token: refreshToken
    });

    if (error) {
      const errorObj = new Error(error.message);
      errorObj.status = 401;
      throw errorObj;
    }

    return data;
  }
};

module.exports = authService;