const User = require('../models/user');
const { validatePaginationParams } = require('../utils/validators');

async function listUsers(req, res, next) {
  try {
    const { valid, page, limit, error } = validatePaginationParams(req.query);
    if (!valid) return res.status(400).json({ error });

    const { role } = req.query;
    const all = User.findAll({ role });
    const start = (page - 1) * limit;
    const data = all.slice(start, start + limit).map(u => u.toPublic());

    res.json({
      data,
      total: all.length,
      page,
      limit,
      totalPages: Math.ceil(all.length / limit),
    });
  } catch (err) {
    next(err);
  }
}

async function getUser(req, res, next) {
  try {
    const user = User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user.toPublic());
  } catch (err) {
    next(err);
  }
}

async function updateUser(req, res, next) {
  try {
    // Users can update themselves; admins can update anyone
    const targetId = Number(req.params.id);
    if (req.user.role !== 'admin' && req.user.id !== targetId) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    // Only admins may change roles
    if (req.body.role && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins may change roles' });
    }

    const user = await User.update(targetId, req.body);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user.toPublic());
  } catch (err) {
    next(err);
  }
}

async function deleteUser(req, res, next) {
  try {
    const targetId = Number(req.params.id);
    if (req.user.role !== 'admin' && req.user.id !== targetId) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const deleted = User.delete(targetId);
    if (!deleted) return res.status(404).json({ error: 'User not found' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { listUsers, getUser, updateUser, deleteUser };
