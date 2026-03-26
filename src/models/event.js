'use strict';

let nextId = 1;
const events = new Map();

const SPORTS = ['football', 'basketball', 'tennis', 'baseball', 'hockey', 'boxing', 'mma', 'golf'];

function seedEvents() {
  const now = Date.now();
  const hour = 3600000;
  const day = 86400000;

  const samples = [
    {
      sport: 'football',
      league: 'Premier League',
      homeTeam: 'Manchester City',
      awayTeam: 'Arsenal',
      startTime: new Date(now + 2 * hour).toISOString(),
      status: 'upcoming',
      markets: {
        moneyline: { home: 1.75, draw: 3.50, away: 4.20 },
        spread: { homeSpread: -1.5, homeOdds: 2.10, awayOdds: 1.75 },
        total: { line: 2.5, over: 1.90, under: 1.90 },
      },
    },
    {
      sport: 'football',
      league: 'La Liga',
      homeTeam: 'Real Madrid',
      awayTeam: 'Barcelona',
      startTime: new Date(now + 5 * hour).toISOString(),
      status: 'upcoming',
      markets: {
        moneyline: { home: 2.10, draw: 3.20, away: 3.40 },
        spread: { homeSpread: -0.5, homeOdds: 1.85, awayOdds: 1.95 },
        total: { line: 3.5, over: 1.85, under: 1.95 },
      },
    },
    {
      sport: 'basketball',
      league: 'NBA',
      homeTeam: 'Los Angeles Lakers',
      awayTeam: 'Golden State Warriors',
      startTime: new Date(now + 3 * hour).toISOString(),
      status: 'upcoming',
      markets: {
        moneyline: { home: 1.90, draw: null, away: 1.95 },
        spread: { homeSpread: -2.5, homeOdds: 1.91, awayOdds: 1.91 },
        total: { line: 225.5, over: 1.91, under: 1.91 },
      },
    },
    {
      sport: 'basketball',
      league: 'NBA',
      homeTeam: 'Boston Celtics',
      awayTeam: 'Miami Heat',
      startTime: new Date(now + 6 * hour).toISOString(),
      status: 'upcoming',
      markets: {
        moneyline: { home: 1.60, draw: null, away: 2.40 },
        spread: { homeSpread: -5.5, homeOdds: 1.91, awayOdds: 1.91 },
        total: { line: 210.5, over: 1.91, under: 1.91 },
      },
    },
    {
      sport: 'tennis',
      league: 'ATP Masters',
      homeTeam: 'Novak Djokovic',
      awayTeam: 'Carlos Alcaraz',
      startTime: new Date(now + 1 * hour).toISOString(),
      status: 'live',
      liveScore: { home: 1, away: 0, currentSet: '3-2' },
      markets: {
        moneyline: { home: 1.55, draw: null, away: 2.55 },
        total: { line: 3.5, over: 1.80, under: 2.00 },
      },
    },
    {
      sport: 'tennis',
      league: 'WTA',
      homeTeam: 'Iga Swiatek',
      awayTeam: 'Coco Gauff',
      startTime: new Date(now + 4 * hour).toISOString(),
      status: 'upcoming',
      markets: {
        moneyline: { home: 1.40, draw: null, away: 2.90 },
        total: { line: 2.5, over: 1.75, under: 2.05 },
      },
    },
    {
      sport: 'football',
      league: 'Champions League',
      homeTeam: 'Bayern Munich',
      awayTeam: 'PSG',
      startTime: new Date(now + day + 2 * hour).toISOString(),
      status: 'upcoming',
      markets: {
        moneyline: { home: 1.95, draw: 3.40, away: 3.80 },
        spread: { homeSpread: -0.5, homeOdds: 1.85, awayOdds: 2.00 },
        total: { line: 3.5, over: 1.90, under: 1.90 },
      },
    },
    {
      sport: 'boxing',
      league: 'WBC Heavyweight',
      homeTeam: 'Tyson Fury',
      awayTeam: 'Anthony Joshua',
      startTime: new Date(now + 2 * day).toISOString(),
      status: 'upcoming',
      markets: {
        moneyline: { home: 1.65, draw: 15.0, away: 2.25 },
      },
    },
    {
      sport: 'baseball',
      league: 'MLB',
      homeTeam: 'New York Yankees',
      awayTeam: 'Boston Red Sox',
      startTime: new Date(now + 4 * hour).toISOString(),
      status: 'upcoming',
      markets: {
        moneyline: { home: 1.80, draw: null, away: 2.05 },
        total: { line: 8.5, over: 1.91, under: 1.91 },
      },
    },
    {
      sport: 'hockey',
      league: 'NHL',
      homeTeam: 'Toronto Maple Leafs',
      awayTeam: 'Montreal Canadiens',
      startTime: new Date(now + 5 * hour).toISOString(),
      status: 'upcoming',
      markets: {
        moneyline: { home: 1.70, draw: null, away: 2.20 },
        total: { line: 5.5, over: 1.91, under: 1.91 },
      },
    },
  ];

  for (const data of samples) {
    const id = String(nextId++);
    events.set(id, { id, ...data, createdAt: new Date().toISOString() });
  }
}

seedEvents();

const Event = {
  findById(id) {
    return events.get(id) || null;
  },

  findAll({ sport, status, league } = {}) {
    let result = Array.from(events.values());
    if (sport) result = result.filter(e => e.sport === sport);
    if (status) result = result.filter(e => e.status === status);
    if (league) result = result.filter(e => e.league.toLowerCase().includes(league.toLowerCase()));
    return result.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
  },

  findLive() {
    return Array.from(events.values()).filter(e => e.status === 'live');
  },

  findFeatured() {
    const all = Array.from(events.values()).filter(e => e.status !== 'settled');
    return all.sort((a, b) => {
      if (a.status === 'live' && b.status !== 'live') return -1;
      if (b.status === 'live' && a.status !== 'live') return 1;
      return new Date(a.startTime) - new Date(b.startTime);
    }).slice(0, 6);
  },

  getSports() {
    return SPORTS;
  },

  update(id, data) {
    const event = events.get(id);
    if (!event) return null;
    Object.assign(event, data);
    return event;
  },

  create(data) {
    const id = String(nextId++);
    const event = { id, ...data, status: 'upcoming', createdAt: new Date().toISOString() };
    events.set(id, event);
    return event;
  },
};

module.exports = Event;
