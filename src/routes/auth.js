// src/routes/auth.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authenticateToken } = require('../middleware/auth');

// Login
router.post('/login', authController.login);

// Role selection
router.post('/select-role/:userId', authController.selectRole);

// Switch role (protected - requires current token)
router.post('/switch-role', authenticateToken, authController.switchRole);

// Refresh token
router.post('/refresh', authController.refreshToken);

// Logout
router.post('/logout', authController.logout);

module.exports = router;