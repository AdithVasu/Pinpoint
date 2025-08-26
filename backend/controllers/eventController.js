const eventService = require('../services/eventService');
const { handleAsync } = require('../utils/asyncHandler');

const eventController = {
  getAllEvents: handleAsync(async (req, res) => {
    const events = await eventService.getAllEvents(req.user);
    
    res.json({
      events: events || [],
      count: events?.length || 0
    });
  }),

  getUserEvents: handleAsync(async (req, res) => {
    const events = await eventService.getUserEvents(req.user.id);
    
    res.json({
      events: events || [],
      count: events?.length || 0
    });
  }),

  getAttendingEvents: handleAsync(async (req, res) => {
    const events = await eventService.getAttendingEvents(req.user.id);
    
    res.json({
      events,
      count: events.length
    });
  }),

  createEvent: handleAsync(async (req, res) => {
    const { 
      title, 
      description, 
      location_name, 
      latitude, 
      longitude, 
      start_time, 
      end_time, 
      max_attendees,
      is_private 
    } = req.body;

    // Validation
    if (!title || !location_name || !latitude || !longitude || !start_time || !end_time) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'Title, location details, and times are required'
      });
    }

    const eventData = {
      creator_id: req.user.id,
      title,
      description,
      location_name,
      latitude,
      longitude,
      start_time,
      end_time,
      max_attendees,
      is_private: is_private || false
    };

    const event = await eventService.createEvent(eventData);
    
    res.status(201).json({
      message: 'Event created successfully',
      event
    });
  }),

  updateEvent: handleAsync(async (req, res) => {
    const { eventId } = req.params;
    const updateData = req.body;

    // Remove fields that shouldn't be updated
    delete updateData.id;
    delete updateData.creator_id;
    delete updateData.created_at;

    const event = await eventService.updateEvent(eventId, req.user.id, updateData);
    
    if (!event) {
      return res.status(404).json({
        error: 'Event not found',
        message: 'Event not found or you do not have permission to update it'
      });
    }

    res.json({
      message: 'Event updated successfully',
      event
    });
  }),

  deleteEvent: handleAsync(async (req, res) => {
    const { eventId } = req.params;

    await eventService.deleteEvent(eventId, req.user.id);
    
    res.json({
      message: 'Event deleted successfully'
    });
  }),

  joinEvent: handleAsync(async (req, res) => {
    const { eventId } = req.params;

    const alreadyJoined = await eventService.checkIfAttending(eventId, req.user.id);
    
    if (alreadyJoined) {
      return res.status(400).json({
        error: 'Already joined',
        message: 'You are already attending this event'
      });
    }

    await eventService.joinEvent(eventId, req.user.id);
    
    res.json({
      message: 'Successfully joined event'
    });
  }),

  leaveEvent: handleAsync(async (req, res) => {
    const { eventId } = req.params;

    await eventService.leaveEvent(eventId, req.user.id);
    
    res.json({
      message: 'Successfully left event'
    });
  })
};

module.exports = eventController;