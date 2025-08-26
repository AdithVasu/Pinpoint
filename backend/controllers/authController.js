const authService = require('../services/authService');
const { handleAsync } = require('../utils/asyncHandler');

const authController = {
  signUp: handleAsync(async (req, res) => {
    const { email, password, userData } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'Email and password are required'
      });
    }

    const result = await authService.signUp(email, password, userData);
    
    res.status(201).json({
      message: 'User created successfully',
      user: result.user,
      session: result.session
    });
  }),

  signIn: handleAsync(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'Email and password are required'
      });
    }

    const result = await authService.signIn(email, password);
    
    res.json({
      message: 'Login successful',
      user: result.user,
      session: result.session
    });
  }),

  signOut: handleAsync(async (req, res) => {
    await authService.signOut();
    
    res.json({
      message: 'Logout successful'
    });
  }),

  getCurrentUser: handleAsync(async (req, res) => {
    res.json({
      user: req.user
    });
  }),

  refreshSession: handleAsync(async (req, res) => {
    const { refresh_token } = req.body;

    if (!refresh_token) {
      return res.status(400).json({
        error: 'Missing refresh token',
        message: 'Refresh token is required'
      });
    }

    const result = await authService.refreshSession(refresh_token);
    
    res.json({
      message: 'Session refreshed successfully',
      session: result.session
    });
  })
};

module.exports = authController;