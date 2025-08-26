const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const friendController = require('../controllers/friendController');

const router = express.Router();

// Friend routes
router.get('/', authenticateToken, friendController.getFriends);
router.get('/search', authenticateToken, friendController.searchUsers);
router.post('/request', authenticateToken, friendController.sendFriendRequest);
router.put('/request/:friendshipId', authenticateToken, friendController.updateFriendRequest);
router.delete('/:friendshipId', authenticateToken, friendController.removeFriend);

module.exports = router;