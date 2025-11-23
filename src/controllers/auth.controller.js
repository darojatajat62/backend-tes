// src/controllers/auth.controller.js
const authService = require('../services/auth.service');

class AuthController {
  async login(req, res) {
    try {
      const result = await authService.login(req.body);
      res.json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async selectRole(req, res) {
    try {
      const result = await authService.selectRole(req.params.userId, req.body);
      res.json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async refreshToken(req, res) {
    try {
      const result = await authService.refreshToken(req.body);
      res.json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async logout(req, res) {
    try {
      const result = await authService.logout(req.body.refreshToken);
      res.json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async switchRole(req, res) {
    try {
      const result = await authService.switchRole(req.user.id, req.body.roleId);
      res.json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  handleError(res, error) {
    console.error('Auth controller error:', error);

    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.errors.map(e => ({
          path: e.path,
          message: e.message
        }))
      });
    }

    const errorMessage = error.message.toLowerCase();

    if (errorMessage.includes('invalid credentials') || 
        errorMessage.includes('invalid refresh token') ||
        errorMessage.includes('account is inactive')) {
      return res.status(401).json({
        success: false,
        message: error.message
      });
    }

    if (errorMessage.includes('validation error') ||
        errorMessage.includes('invalid role selection')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    if (errorMessage.includes('no assigned roles') ||
        errorMessage.includes('no active role found')) {
      return res.status(403).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error',
      ...(process.env.NODE_ENV === 'development' && { error: error.message })
    });
  }
}

module.exports = new AuthController();