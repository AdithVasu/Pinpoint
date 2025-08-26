const { supabaseClient } = require('../config/database');

const friendService = {
  async getFriends(userId) {
    const { data, error } = await supabaseClient
      .from('friendships')
      .select(`
        *,
        requester:profiles!friendships_requester_id_fkey(user_id, username, full_name),
        addressee:profiles!friendships_addressee_id_fkey(user_id, username, full_name)
      `)
      .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`);

    if (error) {
      throw new Error(error.message);
    }

    // Transform data to match frontend expectations
    return data?.map(friendship => {
      const isRequester = friendship.requester_id === userId;
      const friend = isRequester ? friendship.addressee : friendship.requester;
      
      return {
        id: friendship.id,
        user_id: friend.user_id,
        username: friend.username,
        full_name: friend.full_name,
        status: friendship.status,
        is_requester: isRequester,
        created_at: friendship.created_at
      };
    }) || [];
  },

  async searchUsers(searchTerm, currentUserId) {
    const { data, error } = await supabaseClient
      .from('profiles')
      .select('user_id, username, full_name')
      .neq('user_id', currentUserId)
      .or(`username.ilike.%${searchTerm}%,full_name.ilike.%${searchTerm}%`)
      .limit(10);

    if (error) {
      throw new Error(error.message);
    }

    return data;
  },

  async checkExistingFriendship(requesterId, addresseeId) {
    const { data } = await supabaseClient
      .from('friendships')
      .select('id, status')
      .or(`
        and(requester_id.eq.${requesterId},addressee_id.eq.${addresseeId}),
        and(requester_id.eq.${addresseeId},addressee_id.eq.${requesterId})
      `)
      .single();

    return data;
  },

  async sendFriendRequest(requesterId, addresseeId) {
    const { data, error } = await supabaseClient
      .from('friendships')
      .insert({
        requester_id: requesterId,
        addressee_id: addresseeId,
        status: 'pending'
      })
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  },

  async updateFriendRequest(friendshipId, userId, action) {
    const status = action === 'accept' ? 'accepted' : 'rejected';

    const { data, error } = await supabaseClient
      .from('friendships')
      .update({ status })
      .eq('id', friendshipId)
      .eq('addressee_id', userId) // Only addressee can accept/reject
      .eq('status', 'pending') // Can only update pending requests
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  },

  async removeFriend(friendshipId, userId) {
    const { error } = await supabaseClient
      .from('friendships')
      .delete()
      .eq('id', friendshipId)
      .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`);

    if (error) {
      throw new Error(error.message);
    }
  }
};

module.exports = friendService;