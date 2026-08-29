const express = require('express');
const { check } = require('express-validator');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

router.post(
  '/register',
  [
    check('email', 'Valid email is required').isEmail(),
    check('password', 'Password must be at least 6 characters').isLength({ min: 6 }),
    check('name', 'Name is required').notEmpty(),
  ],
  authController.register
);

router.post(
  '/login',
  [
    check('email', 'Valid email is required').isEmail(),
    check('password', 'Password is required').exists(),
  ],
  authController.login
);

router.post('/demo-login', authController.demoLogin);

router.get('/me', authMiddleware, authController.getMe);
router.put('/profile', authMiddleware, authController.updateProfile);

// Admin-only user management
router.get('/users', authMiddleware, requireRole('ADMIN'), authController.getAllUsers);
router.put('/users/:id/role', authMiddleware, requireRole('ADMIN'), authController.updateUserRole);

module.exports = router;
