const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { getWallet, deposit, withdraw, getTransactions } = require('../controllers/walletController');

const router = express.Router();

router.use(requireAuth);

router.get('/',               getWallet);
router.post('/deposit',       deposit);
router.post('/withdraw',      withdraw);
router.get('/transactions',   getTransactions);

module.exports = router;
