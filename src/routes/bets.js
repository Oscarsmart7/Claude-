const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { placeBet, listMyBets, getBet, cancelBet } = require('../controllers/betController');

const router = express.Router();

router.use(requireAuth);

router.post('/',          placeBet);
router.get('/',           listMyBets);
router.get('/:id',        getBet);
router.delete('/:id',     cancelBet);

module.exports = router;
