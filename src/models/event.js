/**
 * In-memory Event model.
 * An Event is a sports match with a set of outcomes (selections) each carrying odds.
 */

const events = new Map();
let nextId = 1;

const STATUSES = ['upcoming', 'live', 'finished', 'cancelled'];

class Event {
  constructor({ id, name, sport, startTime, status = 'upcoming', outcomes, createdAt = new Date() }) {
    this.id = id;
    this.name = name;
    this.sport = sport;
    this.startTime = new Date(startTime);
    this.status = status;
    // outcomes: [{ id, label, odds }]  e.g. [{ id: 1, label: 'Home Win', odds: 1.85 }]
    this.outcomes = outcomes;
    this.createdAt = createdAt;
    this.result = null; // winning outcome id once settled
  }

  static create({ name, sport, startTime, outcomes }) {
    if (!name || !sport || !startTime || !Array.isArray(outcomes) || outcomes.length < 2) {
      const err = new Error('name, sport, startTime and at least 2 outcomes are required');
      err.code = 'VALIDATION';
      throw err;
    }
    for (const o of outcomes) {
      if (!o.label || typeof o.odds !== 'number' || o.odds <= 1) {
        const err = new Error('Each outcome needs a label and odds > 1');
        err.code = 'VALIDATION';
        throw err;
      }
    }
    const normalised = outcomes.map((o, i) => ({ id: i + 1, label: o.label, odds: o.odds }));
    const event = new Event({ id: nextId++, name, sport, startTime, outcomes: normalised });
    events.set(event.id, event);
    return event;
  }

  static findById(id) {
    return events.get(Number(id)) || null;
  }

  static findAll({ sport, status } = {}) {
    let all = Array.from(events.values());
    if (sport) all = all.filter(e => e.sport.toLowerCase() === sport.toLowerCase());
    if (status) all = all.filter(e => e.status === status);
    return all;
  }

  static updateStatus(id, status) {
    if (!STATUSES.includes(status)) {
      const err = new Error(`status must be one of: ${STATUSES.join(', ')}`);
      err.code = 'VALIDATION';
      throw err;
    }
    const event = Event.findById(id);
    if (!event) return null;
    event.status = status;
    return event;
  }

  static settle(id, winningOutcomeId) {
    const event = Event.findById(id);
    if (!event) return null;
    if (event.status !== 'live' && event.status !== 'upcoming') {
      const err = new Error('Event must be live or upcoming to settle');
      err.code = 'VALIDATION';
      throw err;
    }
    const outcome = event.outcomes.find(o => o.id === Number(winningOutcomeId));
    if (!outcome) {
      const err = new Error('Invalid outcome id');
      err.code = 'VALIDATION';
      throw err;
    }
    event.status = 'finished';
    event.result = Number(winningOutcomeId);
    return event;
  }

  static _reset() {
    events.clear();
    nextId = 1;
  }
}

module.exports = Event;
