'use strict';

const { Router } = require('express');
const eventsController = require('../controllers/eventsController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = Router();

router.get('/', eventsController.list);
router.get('/featured', eventsController.featured);
router.get('/live', eventsController.live);
router.get('/sports', eventsController.sports);
router.get('/:id', eventsController.getById);
router.post('/', requireAuth, requireRole('admin'), eventsController.create);

module.exports = router;
