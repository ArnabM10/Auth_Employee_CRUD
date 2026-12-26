const router = require('express').Router();
const { register, login, logout, me } = require('./auth.controller');
const protect = require('./auth.middleware');

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', protect, me);

module.exports = router;