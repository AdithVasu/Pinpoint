const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const messageController = require('../controllers/messageController');

const router = express.Router();

// Message routes
router.get('/:friendId', authenticateToken, messageController.getMessages);
router.post('/', authenticateToken, messageController.sendMessage);
router.get('/', authenticateToken, messageController.getConversations);

module.exports = router;