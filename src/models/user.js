/**
 * In-memory User model (simulates a database layer).
 */

const bcrypt = require('bcryptjs');

const users = new Map();
let nextId = 1;

class User {
  constructor({ id, name, email, passwordHash, role = 'user', createdAt = new Date() }) {
    this.id = id;
    this.name = name;
    this.email = email.toLowerCase().trim();
    this.passwordHash = passwordHash;
    this.role = role;
    this.createdAt = createdAt;
  }

  toPublic() {
    const { passwordHash, ...pub } = this;
    return pub;
  }

  static async create({ name, email, password, role }) {
    const existing = User.findByEmail(email);
    if (existing) {
      const err = new Error('Email already in use');
      err.code = 'DUPLICATE_EMAIL';
      throw err;
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = new User({ id: nextId++, name, email, passwordHash, role });
    users.set(user.id, user);
    return user;
  }

  static findById(id) {
    return users.get(Number(id)) || null;
  }

  static findByEmail(email) {
    const normalised = email.toLowerCase().trim();
    for (const u of users.values()) {
      if (u.email === normalised) return u;
    }
    return null;
  }

  static findAll({ role } = {}) {
    const all = Array.from(users.values());
    return role ? all.filter(u => u.role === role) : all;
  }

  static async update(id, updates) {
    const user = User.findById(id);
    if (!user) return null;

    if (updates.email) {
      const conflict = User.findByEmail(updates.email);
      if (conflict && conflict.id !== user.id) {
        const err = new Error('Email already in use');
        err.code = 'DUPLICATE_EMAIL';
        throw err;
      }
      user.email = updates.email.toLowerCase().trim();
    }
    if (updates.name) user.name = updates.name;
    if (updates.password) {
      user.passwordHash = await bcrypt.hash(updates.password, 10);
    }
    if (updates.role) user.role = updates.role;
    return user;
  }

  static delete(id) {
    return users.delete(Number(id));
  }

  async verifyPassword(plain) {
    return bcrypt.compare(plain, this.passwordHash);
  }

  // Reset store (used in tests)
  static _reset() {
    users.clear();
    nextId = 1;
  }
}

module.exports = User;
