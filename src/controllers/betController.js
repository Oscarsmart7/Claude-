const Bet = require('../models/bet');

function placeBet(req, res, next) {
  try {
    const { eventId, outcomeId, stake } = req.body;
    const bet = Bet.create({ userId: req.user.id, eventId, outcomeId, stake });
    res.status(201).json(bet);
  } catch (err) {
    next(err);
  }
}

function listMyBets(req, res, next) {
  try {
    const { status } = req.query;
    let bets = Bet.findByUser(req.user.id);
    if (status) bets = bets.filter(b => b.status === status);
    res.json(bets);
  } catch (err) {
    next(err);
  }
}

function getBet(req, res, next) {
  try {
    const bet = Bet.findById(req.params.id);
    if (!bet) return res.status(404).json({ error: 'Bet not found' });
    if (bet.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' });
    }
    res.json(bet);
  } catch (err) {
    next(err);
  }
}

function cancelBet(req, res, next) {
  try {
    const bet = Bet.cancel(req.params.id, req.user.id);
    if (!bet) return res.status(404).json({ error: 'Bet not found' });
    res.json(bet);
  } catch (err) {
    next(err);
  }
}

module.exports = { placeBet, listMyBets, getBet, cancelBet };
