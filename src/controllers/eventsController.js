'use strict';

const Event = require('../models/event');

const eventsController = {
  list(req, res, next) {
    try {
      const { sport, status, league } = req.query;
      const events = Event.findAll({ sport, status, league });
      res.json({ data: events, total: events.length });
    } catch (err) {
      next(err);
    }
  },

  featured(req, res, next) {
    try {
      const events = Event.findFeatured();
      res.json({ data: events });
    } catch (err) {
      next(err);
    }
  },

  live(req, res, next) {
    try {
      const events = Event.findLive();
      res.json({ data: events });
    } catch (err) {
      next(err);
    }
  },

  getById(req, res, next) {
    try {
      const event = Event.findById(req.params.id);
      if (!event) {
        const err = new Error('Event not found');
        err.code = 'NOT_FOUND';
        return next(err);
      }
      res.json({ data: event });
    } catch (err) {
      next(err);
    }
  },

  sports(req, res, next) {
    try {
      res.json({ data: Event.getSports() });
    } catch (err) {
      next(err);
    }
  },

  create(req, res, next) {
    try {
      const { sport, league, homeTeam, awayTeam, startTime, markets } = req.body;
      if (!sport || !league || !homeTeam || !awayTeam || !startTime || !markets) {
        const err = new Error('Missing required fields');
        err.code = 'VALIDATION_ERROR';
        return next(err);
      }
      const event = Event.create({ sport, league, homeTeam, awayTeam, startTime, markets });
      res.status(201).json({ data: event });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = eventsController;
