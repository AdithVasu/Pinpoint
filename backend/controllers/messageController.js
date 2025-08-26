const messageService = require('../services/messageService');
const { handleAsync } = require('../utils/asyncHandler');

const messageController = {
  getMessages: handleAsync(async (req, res) => {
    const { friendId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    const messages = await messageService.getMessages(friendId, req.user.id, parseInt(page), parseInt(limit));
    
    res.json({
      messages: messages || [],
      count: messages?.length || 0
    });
  }),

  sendMessage: handleAsync(async (req, res) => {
    const { receiver_id, content } = req.body;

    if (!receiver_id || !content) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'Receiver ID and content are required'
      });
    }

    // Check if users are friends
    const areFriends = await messageService.checkIfFriends(req.user.id, receiver_id);
    
    if (!areFriends) {
      return res.status(403).json({
        error: 'Not friends',
        message: 'You can only send messages to friends'
      });
    }

    const message = await messageService.sendMessage(req.user.id, receiver_id, content);
    
    res.status(201).json({
      message: 'Message sent successfully',
      data: message
    });
  }),

  getConversations: handleAsync(async (req, res) => {
    const conversations = await messageService.getConversations(req.user.id);
    
    res.json({
      conversations: conversations || [],
      count: conversations?.length || 0
    });
  })
};

module.exports = messageController;