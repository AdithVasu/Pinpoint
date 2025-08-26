const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const authController = require('../controllers/authController');

const router = express.Router();

// Authentication routes
router.post('/signup', authController.signUp);
router.post('/signin', authController.signIn);
router.post('/signout', authenticateToken, authController.signOut);
router.get('/me', authenticateToken, authController.getCurrentUser);
router.post('/refresh', authController.refreshSession);

module.exports = router;