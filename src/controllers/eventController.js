const Event = require('../models/event');

function listEvents(req, res, next) {
  try {
    const { sport, status } = req.query;
    const events = Event.findAll({ sport, status });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

function getEvent(req, res, next) {
  try {
    const event = Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    res.json(event);
  } catch (err) {
    next(err);
  }
}

function createEvent(req, res, next) {
  try {
    const { name, sport, startTime, outcomes } = req.body;
    const event = Event.create({ name, sport, startTime, outcomes });
    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
}

function updateStatus(req, res, next) {
  try {
    const { status } = req.body;
    const event = Event.updateStatus(req.params.id, status);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    res.json(event);
  } catch (err) {
    next(err);
  }
}

function settleEvent(req, res, next) {
  try {
    const { winningOutcomeId } = req.body;
    const event = Event.settle(req.params.id, winningOutcomeId);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    // Settle all bets on this event
    const Bet = require('../models/bet');
    const Wallet = require('../models/wallet');
    const bets = Bet.findByEvent(event.id);
    for (const bet of bets) {
      if (bet.status !== 'pending') continue;
      if (bet.outcomeId === event.result) {
        bet.status = 'won';
        const payout = parseFloat((bet.stake * bet.oddsAtPlacement).toFixed(2));
        bet.payout = payout;
        const wallet = Wallet.findByUser(bet.userId);
        if (wallet) Wallet.credit(wallet.userId, payout);
      } else {
        bet.status = 'lost';
        bet.payout = 0;
      }
    }

    res.json(event);
  } catch (err) {
    next(err);
  }
}

module.exports = { listEvents, getEvent, createEvent, updateStatus, settleEvent };
