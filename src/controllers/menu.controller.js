// src/controllers/menu.controller.js
const menuService = require('../services/menu.service');

class MenuController {
  constructor() {
    // Bind semua method ke instance
    this.getMenus = this.getMenus.bind(this);
    this.getMenuTree = this.getMenuTree.bind(this);
    this.getMenuById = this.getMenuById.bind(this);
    this.getUserMenus = this.getUserMenus.bind(this);
    this.getRoleMenuPermissions = this.getRoleMenuPermissions.bind(this);
    this.createMenu = this.createMenu.bind(this);
    this.updateMenu = this.updateMenu.bind(this);
    this.deleteMenu = this.deleteMenu.bind(this);
    this.assignMenuToRole = this.assignMenuToRole.bind(this);
    this.handleError = this.handleError.bind(this);
  }

  async getMenus(req, res) {
    try {
      const result = await menuService.getMenus();
      res.json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async getMenuTree(req, res) {
    try {
      const result = await menuService.getMenuTree();
      res.json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async getMenuById(req, res) {
    try {
      const { id } = req.params;
      const result = await menuService.getMenuById(id);
      res.json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async getUserMenus(req, res) {
    try {
      const result = await menuService.getUserMenus(req.user, req.currentRole);
      res.json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async getRoleMenuPermissions(req, res) {
    try {
      const { roleId } = req.params;
      const result = await menuService.getRoleMenuPermissions(roleId);
      res.json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async createMenu(req, res) {
    try {
      const result = await menuService.createMenu(req.body);
      res.status(201).json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async updateMenu(req, res) {
    try {
      const { id } = req.params;
      const result = await menuService.updateMenu(id, req.body);
      res.json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async deleteMenu(req, res) {
    try {
      const { id } = req.params;
      const result = await menuService.deleteMenu(id);
      res.json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async assignMenuToRole(req, res) {
    try {
      const result = await menuService.assignMenuToRole(req.body);
      res.json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  handleError(res, error) {
    console.error('Menu controller error:', error);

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

    if (errorMessage.includes('validation error') ||
        errorMessage.includes('cannot be its own parent') ||
        errorMessage.includes('parent menu not found') ||
        errorMessage.includes('with child menus')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    if (errorMessage.includes('authentication required')) {
      return res.status(401).json({
        success: false,
        message: error.message
      });
    }

    if (errorMessage.includes('permission denied') ||
        errorMessage.includes('unauthorized')) {
      return res.status(403).json({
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

module.exports = new MenuController();