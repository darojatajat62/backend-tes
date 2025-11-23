const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authenticateToken } = require('../middleware/auth');

router.post('/login', authController.login);
router.post('/select-role/:userId', authController.selectRole);
router.post('/switch-role', authenticateToken, authController.switchRole);
router.post('/refresh', authController.refreshToken);
router.post('/logout', authController.logout);

module.exports = router;