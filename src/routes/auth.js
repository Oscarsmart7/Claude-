const { Router } = require('express');
const { register, login, getMe } = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const { validateRegistration } = require('../middleware/validation');

const router = Router();

router.post('/register', validateRegistration, register);
router.post('/login', login);
router.get('/me', requireAuth, getMe);

module.exports = router;
