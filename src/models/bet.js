'use strict';

let nextId = 1;
const bets = new Map();

const Bet = {
  create({ userId, eventId, market, selection, odds, stake, eventSnapshot }) {
    const id = String(nextId++);
    const potentialWin = parseFloat((stake * odds).toFixed(2));
    const bet = {
      id,
      userId,
      eventId,
      market,
      selection,
      odds,
      stake,
      potentialWin,
      eventSnapshot,
      status: 'pending',
      createdAt: new Date().toISOString(),
      settledAt: null,
      result: null,
    };
    bets.set(id, bet);
    return bet;
  },

  findById(id) {
    return bets.get(id) || null;
  },

  findByUser(userId, { status } = {}) {
    let result = Array.from(bets.values()).filter(b => b.userId === userId);
    if (status) result = result.filter(b => b.status === status);
    return result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  findByEvent(eventId) {
    return Array.from(bets.values()).filter(b => b.eventId === eventId);
  },

  settle(id, result) {
    const bet = bets.get(id);
    if (!bet) return null;
    if (bet.status !== 'pending') throw Object.assign(new Error('Bet already settled'), { code: 'BET_ALREADY_SETTLED' });
    bet.status = result === 'win' ? 'won' : result === 'void' ? 'void' : 'lost';
    bet.result = result;
    bet.settledAt = new Date().toISOString();
    return bet;
  },

  getUserStats(userId) {
    const userBets = Array.from(bets.values()).filter(b => b.userId === userId);
    const settled = userBets.filter(b => b.status !== 'pending');
    const won = settled.filter(b => b.status === 'won');
    const totalStaked = userBets.reduce((s, b) => s + b.stake, 0);
    const totalWon = won.reduce((s, b) => s + b.potentialWin, 0);
    return {
      total: userBets.length,
      pending: userBets.filter(b => b.status === 'pending').length,
      won: won.length,
      lost: settled.filter(b => b.status === 'lost').length,
      totalStaked: parseFloat(totalStaked.toFixed(2)),
      totalWon: parseFloat(totalWon.toFixed(2)),
      profit: parseFloat((totalWon - totalStaked + (userBets.filter(b=>b.status==='pending').reduce((s,b)=>s+b.stake,0))).toFixed(2)),
    };
  },
};

module.exports = Bet;
