'use strict';

const Bet = require('../models/bet');
const Event = require('../models/event');
const Wallet = require('../models/wallet');

const betsController = {
  place(req, res, next) {
    try {
      const userId = req.user.id;
      const { eventId, market, selection, odds, stake } = req.body;

      if (!eventId || !market || !selection || !odds || !stake) {
        const err = new Error('Missing required fields: eventId, market, selection, odds, stake');
        err.code = 'VALIDATION_ERROR';
        return next(err);
      }
      if (typeof stake !== 'number' || stake <= 0) {
        const err = new Error('Stake must be a positive number');
        err.code = 'VALIDATION_ERROR';
        return next(err);
      }
      if (stake < 1) {
        const err = new Error('Minimum stake is $1.00');
        err.code = 'VALIDATION_ERROR';
        return next(err);
      }
      if (stake > 10000) {
        const err = new Error('Maximum stake is $10,000.00');
        err.code = 'VALIDATION_ERROR';
        return next(err);
      }

      const event = Event.findById(eventId);
      if (!event) {
        const err = new Error('Event not found');
        err.code = 'NOT_FOUND';
        return next(err);
      }
      if (event.status === 'settled' || event.status === 'cancelled') {
        const err = new Error('Betting is closed for this event');
        err.code = 'BETTING_CLOSED';
        return next(err);
      }

      Wallet.debit(userId, stake, `Bet on ${event.homeTeam} vs ${event.awayTeam}`);

      const bet = Bet.create({
        userId,
        eventId,
        market,
        selection,
        odds: parseFloat(odds),
        stake: parseFloat(stake),
        eventSnapshot: {
          sport: event.sport,
          league: event.league,
          homeTeam: event.homeTeam,
          awayTeam: event.awayTeam,
          startTime: event.startTime,
        },
      });

      const wallet = Wallet.findByUserId(userId);
      res.status(201).json({ data: bet, balance: wallet.balance });
    } catch (err) {
      next(err);
    }
  },

  list(req, res, next) {
    try {
      const userId = req.user.id;
      const { status } = req.query;
      const bets = Bet.findByUser(userId, { status });
      res.json({ data: bets, total: bets.length });
    } catch (err) {
      next(err);
    }
  },

  getById(req, res, next) {
    try {
      const bet = Bet.findById(req.params.id);
      if (!bet) {
        const err = new Error('Bet not found');
        err.code = 'NOT_FOUND';
        return next(err);
      }
      if (bet.userId !== req.user.id && req.user.role !== 'admin') {
        const err = new Error('Forbidden');
        err.code = 'FORBIDDEN';
        return next(err);
      }
      res.json({ data: bet });
    } catch (err) {
      next(err);
    }
  },

  stats(req, res, next) {
    try {
      const stats = Bet.getUserStats(req.user.id);
      res.json({ data: stats });
    } catch (err) {
      next(err);
    }
  },

  settle(req, res, next) {
    try {
      const { result } = req.body;
      if (!['win', 'loss', 'void'].includes(result)) {
        const err = new Error('Result must be win, loss, or void');
        err.code = 'VALIDATION_ERROR';
        return next(err);
      }

      const bet = Bet.findById(req.params.id);
      if (!bet) {
        const err = new Error('Bet not found');
        err.code = 'NOT_FOUND';
        return next(err);
      }

      const settled = Bet.settle(bet.id, result);

      if (result === 'win') {
        Wallet.credit(bet.userId, settled.potentialWin, `Winnings: ${bet.eventSnapshot.homeTeam} vs ${bet.eventSnapshot.awayTeam}`);
      } else if (result === 'void') {
        Wallet.credit(bet.userId, bet.stake, `Void refund: ${bet.eventSnapshot.homeTeam} vs ${bet.eventSnapshot.awayTeam}`);
      }

      res.json({ data: settled });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = betsController;
