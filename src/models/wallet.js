'use strict';

const wallets = new Map();

const Wallet = {
  findByUserId(userId) {
    if (!wallets.has(userId)) {
      wallets.set(userId, {
        userId,
        balance: 1000.00,
        currency: 'USD',
        transactions: [],
        createdAt: new Date().toISOString(),
      });
    }
    return wallets.get(userId);
  },

  deposit(userId, amount) {
    const wallet = this.findByUserId(userId);
    if (amount <= 0) throw Object.assign(new Error('Amount must be positive'), { code: 'INVALID_AMOUNT' });
    wallet.balance = parseFloat((wallet.balance + amount).toFixed(2));
    wallet.transactions.push({
      id: Date.now().toString(),
      type: 'deposit',
      amount,
      balance: wallet.balance,
      createdAt: new Date().toISOString(),
    });
    return wallet;
  },

  withdraw(userId, amount) {
    const wallet = this.findByUserId(userId);
    if (amount <= 0) throw Object.assign(new Error('Amount must be positive'), { code: 'INVALID_AMOUNT' });
    if (wallet.balance < amount) throw Object.assign(new Error('Insufficient balance'), { code: 'INSUFFICIENT_BALANCE' });
    wallet.balance = parseFloat((wallet.balance - amount).toFixed(2));
    wallet.transactions.push({
      id: Date.now().toString(),
      type: 'withdrawal',
      amount: -amount,
      balance: wallet.balance,
      createdAt: new Date().toISOString(),
    });
    return wallet;
  },

  debit(userId, amount, description = 'bet') {
    const wallet = this.findByUserId(userId);
    if (wallet.balance < amount) throw Object.assign(new Error('Insufficient balance'), { code: 'INSUFFICIENT_BALANCE' });
    wallet.balance = parseFloat((wallet.balance - amount).toFixed(2));
    wallet.transactions.push({
      id: Date.now().toString(),
      type: 'bet_placed',
      amount: -amount,
      description,
      balance: wallet.balance,
      createdAt: new Date().toISOString(),
    });
    return wallet;
  },

  credit(userId, amount, description = 'winnings') {
    const wallet = this.findByUserId(userId);
    wallet.balance = parseFloat((wallet.balance + amount).toFixed(2));
    wallet.transactions.push({
      id: Date.now().toString(),
      type: 'winnings',
      amount,
      description,
      balance: wallet.balance,
      createdAt: new Date().toISOString(),
    });
    return wallet;
  },
};

module.exports = Wallet;
