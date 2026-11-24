const express = require('express');
const {
  registerUser,
  loginUser,
  forgotPassword,
  resetPassword,
} = require('../controllers/authController');

const router = express.Router();

const attempts = new Map();
const authRateLimit = (limit, windowMs) => (req, res, next) => {
  const key = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const record = attempts.get(key);
  if (!record || record.expiresAt <= now) {
    attempts.set(key, { count: 1, expiresAt: now + windowMs });
    return next();
  }
  if (record.count >= limit) {
    return res.status(429).json({ message: 'Too many attempts. Please try again later.' });
  }
  record.count += 1;
  return next();
};

router.post('/register', authRateLimit(10, 15 * 60 * 1000), registerUser);
router.post('/login', authRateLimit(10, 15 * 60 * 1000), loginUser);
router.post('/forgot-password', authRateLimit(5, 15 * 60 * 1000), forgotPassword);
router.post('/reset-password', authRateLimit(10, 15 * 60 * 1000), resetPassword);

module.exports = router;
