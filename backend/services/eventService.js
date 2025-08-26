const { supabaseClient } = require('../config/database');

const eventService = {
  async getAllEvents(user) {
    let query = supabaseClient
      .from('events')
      .select('*, event_attendees(count)')
      .gte('end_time', new Date().toISOString());

    // If user is authenticated, show their events + friends' events
    // If not authenticated, could show only public events
    if (user) {
      // This would need to be adjusted based on your RLS policies
      // For now, keeping the same logic as frontend
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(error.message);
    }

    return data;
  },

  async getUserEvents(userId) {
    const { data, error } = await supabaseClient
      .from('events')
      .select('*, event_attendees(count)')
      .eq('creator_id', userId)
      .gte('end_time', new Date().toISOString())
      .order('start_time', { ascending: true });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  },

  async getAttendingEvents(userId) {
    const { data, error } = await supabaseClient
      .from('event_attendees')
      .select(`
        event_id,
        events!inner(
          id, title, description, location_name, 
          start_time, end_time, creator_id
        )
      `)
      .eq('user_id', userId);

    if (error) {
      throw new Error(error.message);
    }

    // Transform the data to match frontend expectations
    return data?.map(item => ({
      ...item.events,
      attendee_count: 1 // Would need additional query for accurate count
    })) || [];
  },

  async createEvent(eventData) {
    const { data, error } = await supabaseClient
      .from('events')
      .insert(eventData)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  },

  async updateEvent(eventId, userId, updateData) {
    const { data, error } = await supabaseClient
      .from('events')
      .update(updateData)
      .eq('id', eventId)
      .eq('creator_id', userId) // Ensure user owns the event
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  },

  async deleteEvent(eventId, userId) {
    const { error } = await supabaseClient
      .from('events')
      .delete()
      .eq('id', eventId)
      .eq('creator_id', userId);

    if (error) {
      throw new Error(error.message);
    }
  },

  async checkIfAttending(eventId, userId) {
    const { data } = await supabaseClient
      .from('event_attendees')
      .select('id')
      .eq('event_id', eventId)
      .eq('user_id', userId)
      .single();

    return !!data;
  },

  async joinEvent(eventId, userId) {
    const { error } = await supabaseClient
      .from('event_attendees')
      .insert({
        event_id: eventId,
        user_id: userId
      });

    if (error) {
      throw new Error(error.message);
    }
  },

  async leaveEvent(eventId, userId) {
    const { error } = await supabaseClient
      .from('event_attendees')
      .delete()
      .eq('event_id', eventId)
      .eq('user_id', userId);

    if (error) {
      throw new Error(error.message);
    }
  }
};

module.exports = eventService;
