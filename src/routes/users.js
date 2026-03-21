const { Router } = require('express');
const { listUsers, getUser, updateUser, deleteUser } = require('../controllers/userController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = Router();

router.use(requireAuth);

router.get('/',        requireRole('admin'), listUsers);
router.get('/:id',     getUser);
router.patch('/:id',   updateUser);
router.delete('/:id',  deleteUser);

module.exports = router;
