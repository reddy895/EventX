const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const { validateRegister, validateLogin } = require('../middleware/validationMiddleware');

router.post('/register', validateRegister, authController.register);
router.post('/login', validateLogin, authController.login);
router.post('/demo-login', authController.demoLogin);

router.get('/me', authMiddleware, authController.getMe);
router.put('/profile', authMiddleware, authController.updateProfile);

// Admin-only user management
router.get('/users', authMiddleware, requireRole('ADMIN'), authController.getAllUsers);
router.put('/users/:id/role', authMiddleware, requireRole('ADMIN'), authController.updateUserRole);

module.exports = router;
