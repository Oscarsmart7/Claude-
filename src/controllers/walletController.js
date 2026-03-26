const Wallet = require('../models/wallet');

function getWallet(req, res, next) {
  try {
    const wallet = Wallet.getOrCreate(req.user.id);
    res.json(wallet);
  } catch (err) {
    next(err);
  }
}

function deposit(req, res, next) {
  try {
    const { amount } = req.body;
    const wallet = Wallet.deposit(req.user.id, amount);
    res.json(wallet);
  } catch (err) {
    next(err);
  }
}

function withdraw(req, res, next) {
  try {
    const { amount } = req.body;
    const wallet = Wallet.withdraw(req.user.id, amount);
    res.json(wallet);
  } catch (err) {
    next(err);
  }
}

function getTransactions(req, res, next) {
  try {
    const wallet = Wallet.getOrCreate(req.user.id);
    res.json(wallet.transactions);
  } catch (err) {
    next(err);
  }
}

module.exports = { getWallet, deposit, withdraw, getTransactions };
