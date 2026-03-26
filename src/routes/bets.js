'use strict';

const { Router } = require('express');
const betsController = require('../controllers/betsController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = Router();

router.use(requireAuth);

router.post('/', betsController.place);
router.get('/', betsController.list);
router.get('/stats', betsController.stats);
router.get('/:id', betsController.getById);
router.patch('/:id/settle', requireRole('admin'), betsController.settle);

module.exports = router;
