const { supabaseClient } = require('../config/database');

const messageService = {
  async getMessages(friendId, userId, page = 1, limit = 50) {
    const offset = (page - 1) * limit;

    const { data, error } = await supabaseClient
      .from('messages')
      .select(`
        *,
        sender:profiles!messages_sender_id_fkey(user_id, username, full_name),
        receiver:profiles!messages_receiver_id_fkey(user_id, username, full_name)
      `)
      .or(`and(sender_id.eq.${userId},receiver_id.eq.${friendId}),and(sender_id.eq.${friendId},receiver_id.eq.${userId})`)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      throw new Error(error.message);
    }

    return data;
  },

  async checkIfFriends(userId1, userId2) {
    const { data } = await supabaseClient
      .from('friendships')
      .select('id')
      .or(`
        and(requester_id.eq.${userId1},addressee_id.eq.${userId2}),
        and(requester_id.eq.${userId2},addressee_id.eq.${userId1})
      `)
      .eq('status', 'accepted')
      .single();

    return !!data;
  },

  async sendMessage(senderId, receiverId, content) {
    const { data, error } = await supabaseClient
      .from('messages')
      .insert({
        sender_id: senderId,
        receiver_id: receiverId,
        content
      })
      .select(`
        *,
        sender:profiles!messages_sender_id_fkey(user_id, username, full_name),
        receiver:profiles!messages_receiver_id_fkey(user_id, username, full_name)
      `)
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  },

  async getConversations(userId) {
    // Get all messages involving the user
    const { data: messages, error } = await supabaseClient
      .from('messages')
      .select(`
        *,
        sender:profiles!messages_sender_id_fkey(user_id, username, full_name),
        receiver:profiles!messages_receiver_id_fkey(user_id, username, full_name)
      `)
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    // Group by conversation partner and get latest message
    const conversationMap = new Map();
    
    messages?.forEach(message => {
      const partnerId = message.sender_id === userId ? message.receiver_id : message.sender_id;
      const partner = message.sender_id === userId ? message.receiver : message.sender;
      
      if (!conversationMap.has(partnerId)) {
        conversationMap.set(partnerId, {
          partner_id: partnerId,
          partner_username: partner.username,
          partner_full_name: partner.full_name,
          latest_message: message.content,
          latest_message_time: message.created_at,
          is_sender: message.sender_id === userId
        });
      }
    });

    return Array.from(conversationMap.values());
  }
};

module.exports = messageService;