const express = require('express');
const { authenticateToken, optionalAuth } = require('../middleware/auth');
const eventController = require('../controllers/eventController');

const router = express.Router();

// Event routes
router.get('/', optionalAuth, eventController.getAllEvents);
router.get('/my-events', authenticateToken, eventController.getUserEvents);
router.get('/attending', authenticateToken, eventController.getAttendingEvents);
router.post('/', authenticateToken, eventController.createEvent);
router.put('/:eventId', authenticateToken, eventController.updateEvent);
router.delete('/:eventId', authenticateToken, eventController.deleteEvent);
router.post('/:eventId/join', authenticateToken, eventController.joinEvent);
router.delete('/:eventId/leave', authenticateToken, eventController.leaveEvent);

module.exports = router;