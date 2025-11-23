// src/controllers/role.controller.js
const roleService = require('../services/role.service');

class RoleController {
  constructor() {
    // Bind methods untuk maintain context
    this.getRoles = this.getRoles.bind(this);
    this.getRoleById = this.getRoleById.bind(this);
    this.createRole = this.createRole.bind(this);
    this.updateRole = this.updateRole.bind(this);
    this.deleteRole = this.deleteRole.bind(this);
    this.getRolePermissions = this.getRolePermissions.bind(this);
    this.updateRolePermissions = this.updateRolePermissions.bind(this);
    this.getRoleUsers = this.getRoleUsers.bind(this);
    this.handleError = this.handleError.bind(this);
  }

  async getRoles(req, res) {
    try {
      const result = await roleService.getRoles();
      res.json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async getRoleById(req, res) {
    try {
      const { id } = req.params;
      const result = await roleService.getRoleById(id);
      res.json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async createRole(req, res) {
    try {
      const result = await roleService.createRole(req.body);
      res.status(201).json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async updateRole(req, res) {
    try {
      const { id } = req.params;
      const result = await roleService.updateRole(id, req.body);
      res.json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async deleteRole(req, res) {
    try {
      const { id } = req.params;
      const result = await roleService.deleteRole(id);
      res.json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async getRolePermissions(req, res) {
    try {
      const { id } = req.params;
      const result = await roleService.getRolePermissions(id);
      res.json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async updateRolePermissions(req, res) {
    try {
      const { id } = req.params;
      const result = await roleService.updateRolePermissions(id, req.body);
      res.json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async getRoleUsers(req, res) {
    try {
      const { id } = req.params;
      const result = await roleService.getRoleUsers(id);
      res.json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  // Tambahan endpoint untuk user-role management
  async assignRoleToUser(req, res) {
    try {
      const { userId, roleId } = req.body;
      const result = await roleService.assignRoleToUser(userId, roleId);
      res.status(201).json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async removeRoleFromUser(req, res) {
    try {
      const { userId, roleId } = req.body;
      const result = await roleService.removeRoleFromUser(userId, roleId);
      res.json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async getUserRoles(req, res) {
    try {
      const { userId } = req.params;
      const result = await roleService.getUserRoles(userId);
      res.json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async getRoleStatistics(req, res) {
    try {
      const result = await roleService.getRoleStatistics();
      res.json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  handleError(res, error) {
    console.error('Role controller error:', error);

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

    // Handle specific error cases
    if (errorMessage.includes('not found')) {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }

    if (errorMessage.includes('already exists') ||
        errorMessage.includes('validation error') ||
        errorMessage.includes('assigned users') ||
        errorMessage.includes('already has this role')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    // Default server error
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      ...(process.env.NODE_ENV === 'development' && { error: error.message })
    });
  }
}

module.exports = new RoleController();