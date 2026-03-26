'use strict';

const { Router } = require('express');
const walletController = require('../controllers/walletController');
const { requireAuth } = require('../middleware/auth');

const router = Router();

router.use(requireAuth);

router.get('/', walletController.get);
router.post('/deposit', walletController.deposit);
router.post('/withdraw', walletController.withdraw);
router.get('/transactions', walletController.transactions);

module.exports = router;
