const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { listEvents, getEvent, createEvent, updateStatus, settleEvent } = require('../controllers/eventController');

const router = express.Router();

// Public
router.get('/',    listEvents);
router.get('/:id', getEvent);

// Admin only
router.post('/',              requireAuth, requireRole('admin'), createEvent);
router.patch('/:id/status',   requireAuth, requireRole('admin'), updateStatus);
router.post('/:id/settle',    requireAuth, requireRole('admin'), settleEvent);

module.exports = router;
