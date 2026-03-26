'use strict';

const Wallet = require('../models/wallet');

const walletController = {
  get(req, res, next) {
    try {
      const wallet = Wallet.findByUserId(req.user.id);
      res.json({ data: wallet });
    } catch (err) {
      next(err);
    }
  },

  deposit(req, res, next) {
    try {
      const { amount } = req.body;
      if (typeof amount !== 'number' || amount <= 0) {
        const err = new Error('Amount must be a positive number');
        err.code = 'VALIDATION_ERROR';
        return next(err);
      }
      if (amount > 50000) {
        const err = new Error('Maximum deposit is $50,000');
        err.code = 'VALIDATION_ERROR';
        return next(err);
      }
      const wallet = Wallet.deposit(req.user.id, amount);
      res.json({ data: wallet });
    } catch (err) {
      next(err);
    }
  },

  withdraw(req, res, next) {
    try {
      const { amount } = req.body;
      if (typeof amount !== 'number' || amount <= 0) {
        const err = new Error('Amount must be a positive number');
        err.code = 'VALIDATION_ERROR';
        return next(err);
      }
      const wallet = Wallet.withdraw(req.user.id, amount);
      res.json({ data: wallet });
    } catch (err) {
      next(err);
    }
  },

  transactions(req, res, next) {
    try {
      const wallet = Wallet.findByUserId(req.user.id);
      const txns = [...wallet.transactions].reverse();
      res.json({ data: txns, total: txns.length });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = walletController;
