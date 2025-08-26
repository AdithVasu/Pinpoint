const friendService = require('../services/friendService');
const { handleAsync } = require('../utils/asyncHandler');

const friendController = {
  getFriends: handleAsync(async (req, res) => {
    const friends = await friendService.getFriends(req.user.id);
    
    res.json({
      friends,
      count: friends.length
    });
  }),

  searchUsers: handleAsync(async (req, res) => {
    const { q: searchTerm } = req.query;

    if (!searchTerm || searchTerm.length < 2) {
      return res.status(400).json({
        error: 'Invalid search term',
        message: 'Search term must be at least 2 characters long'
      });
    }

    const users = await friendService.searchUsers(searchTerm, req.user.id);
    
    res.json({
      users: users || [],
      count: users?.length || 0
    });
  }),

  sendFriendRequest: handleAsync(async (req, res) => {
    const { user_id: addresseeId } = req.body;

    if (!addresseeId) {
      return res.status(400).json({
        error: 'Missing user ID',
        message: 'Target user ID is required'
      });
    }

    if (addresseeId === req.user.id) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'Cannot send friend request to yourself'
      });
    }

    const existingFriendship = await friendService.checkExistingFriendship(req.user.id, addresseeId);
    
    if (existingFriendship) {
      return res.status(400).json({
        error: 'Friendship exists',
        message: `Friendship already exists with status: ${existingFriendship.status}`
      });
    }

    const friendship = await friendService.sendFriendRequest(req.user.id, addresseeId);
    
    res.status(201).json({
      message: 'Friend request sent successfully',
      friendship
    });
  }),

  updateFriendRequest: handleAsync(async (req, res) => {
    const { friendshipId } = req.params;
    const { action } = req.body; // 'accept' or 'reject'

    if (!action || !['accept', 'reject'].includes(action)) {
      return res.status(400).json({
        error: 'Invalid action',
        message: 'Action must be either "accept" or "reject"'
      });
    }

    const friendship = await friendService.updateFriendRequest(friendshipId, req.user.id, action);
    
    if (!friendship) {
      return res.status(404).json({
        error: 'Request not found',
        message: 'Friend request not found or you do not have permission to update it'
      });
    }

    res.json({
      message: `Friend request ${action}ed successfully`,
      friendship
    });
  }),

  removeFriend: handleAsync(async (req, res) => {
    const { friendshipId } = req.params;

    await friendService.removeFriend(friendshipId, req.user.id);
    
    res.json({
      message: 'Friendship removed successfully'
    });
  })
};

module.exports = friendController;