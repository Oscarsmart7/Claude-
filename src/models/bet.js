/**
 * In-memory Bet model.
 */

const bets = new Map();
let nextId = 1;

class Bet {
  constructor({ id, userId, eventId, outcomeId, stake, oddsAtPlacement, status = 'pending', createdAt = new Date() }) {
    this.id = id;
    this.userId = userId;
    this.eventId = eventId;
    this.outcomeId = outcomeId;
    this.stake = stake;
    this.oddsAtPlacement = oddsAtPlacement;
    this.status = status; // pending | won | lost | cancelled
    this.payout = null;
    this.createdAt = createdAt;
  }

  static create({ userId, eventId, outcomeId, stake }) {
    const Event = require('./event');
    const Wallet = require('./wallet');

    const event = Event.findById(eventId);
    if (!event) {
      const err = new Error('Event not found');
      err.code = 'NOT_FOUND';
      throw err;
    }
    if (event.status !== 'upcoming' && event.status !== 'live') {
      const err = new Error('Bets are only accepted for upcoming or live events');
      err.code = 'VALIDATION';
      throw err;
    }
    const outcome = event.outcomes.find(o => o.id === Number(outcomeId));
    if (!outcome) {
      const err = new Error('Invalid outcome id');
      err.code = 'VALIDATION';
      throw err;
    }
    if (typeof stake !== 'number' || stake <= 0) {
      const err = new Error('Stake must be a positive number');
      err.code = 'VALIDATION';
      throw err;
    }

    const wallet = Wallet.getOrCreate(userId);
    if (wallet.balance < stake) {
      const err = new Error('Insufficient balance — please deposit funds first');
      err.code = 'VALIDATION';
      throw err;
    }

    Wallet.debit(userId, stake);

    const bet = new Bet({
      id: nextId++,
      userId: Number(userId),
      eventId: Number(eventId),
      outcomeId: Number(outcomeId),
      stake,
      oddsAtPlacement: outcome.odds,
    });
    bets.set(bet.id, bet);
    return bet;
  }

  static findById(id) {
    return bets.get(Number(id)) || null;
  }

  static findByUser(userId) {
    return Array.from(bets.values()).filter(b => b.userId === Number(userId));
  }

  static findByEvent(eventId) {
    return Array.from(bets.values()).filter(b => b.eventId === Number(eventId));
  }

  static cancel(id, userId) {
    const bet = Bet.findById(id);
    if (!bet) return null;
    if (bet.userId !== Number(userId)) {
      const err = new Error('You can only cancel your own bets');
      err.code = 'FORBIDDEN';
      throw err;
    }
    if (bet.status !== 'pending') {
      const err = new Error('Only pending bets can be cancelled');
      err.code = 'VALIDATION';
      throw err;
    }
    const Event = require('./event');
    const event = Event.findById(bet.eventId);
    if (event && event.status === 'live') {
      const err = new Error('Cannot cancel a bet on a live event');
      err.code = 'VALIDATION';
      throw err;
    }
    const Wallet = require('./wallet');
    Wallet.credit(bet.userId, bet.stake);
    bet.status = 'cancelled';
    return bet;
  }

  static _reset() {
    bets.clear();
    nextId = 1;
  }
}

module.exports = Bet;
