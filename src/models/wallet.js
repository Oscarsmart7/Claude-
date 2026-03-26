/**
 * In-memory Wallet model.
 * Each user has one wallet. Transactions are tracked for audit purposes.
 */

const wallets = new Map(); // userId -> wallet

class Wallet {
  constructor({ userId, balance = 0 }) {
    this.userId = userId;
    this.balance = balance;
    this.transactions = [];
  }

  static findByUser(userId) {
    return wallets.get(Number(userId)) || null;
  }

  static getOrCreate(userId) {
    const id = Number(userId);
    if (!wallets.has(id)) {
      wallets.set(id, new Wallet({ userId: id }));
    }
    return wallets.get(id);
  }

  static deposit(userId, amount) {
    Wallet._validateAmount(amount);
    const wallet = Wallet.getOrCreate(userId);
    wallet.balance = parseFloat((wallet.balance + amount).toFixed(2));
    wallet.transactions.push({ type: 'deposit', amount, balance: wallet.balance, createdAt: new Date() });
    return wallet;
  }

  static withdraw(userId, amount) {
    Wallet._validateAmount(amount);
    const wallet = Wallet.getOrCreate(userId);
    if (wallet.balance < amount) {
      const err = new Error('Insufficient balance');
      err.code = 'VALIDATION';
      throw err;
    }
    wallet.balance = parseFloat((wallet.balance - amount).toFixed(2));
    wallet.transactions.push({ type: 'withdrawal', amount, balance: wallet.balance, createdAt: new Date() });
    return wallet;
  }

  static credit(userId, amount) {
    const wallet = Wallet.getOrCreate(userId);
    wallet.balance = parseFloat((wallet.balance + amount).toFixed(2));
    wallet.transactions.push({ type: 'winnings', amount, balance: wallet.balance, createdAt: new Date() });
    return wallet;
  }

  static debit(userId, amount) {
    // Internal: deduct stake when placing a bet (balance already checked)
    const wallet = Wallet.getOrCreate(userId);
    wallet.balance = parseFloat((wallet.balance - amount).toFixed(2));
    wallet.transactions.push({ type: 'bet_stake', amount, balance: wallet.balance, createdAt: new Date() });
    return wallet;
  }

  static _validateAmount(amount) {
    if (typeof amount !== 'number' || amount <= 0) {
      const err = new Error('Amount must be a positive number');
      err.code = 'VALIDATION';
      throw err;
    }
  }

  static _reset() {
    wallets.clear();
  }
}

module.exports = Wallet;
