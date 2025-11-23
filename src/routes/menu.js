// src/routes/menu.js
const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menu.controller');
const { authenticateToken } = require('../middleware/auth');

// @route   GET /api/menus
// @desc    Get all menus (flat list)
// @access  Public
router.get('/', menuController.getMenus);

// @route   GET /api/menus/tree
// @desc    Get menu tree (hierarchical)
// @access  Public
router.get('/tree', menuController.getMenuTree);

// @route   GET /api/menus/:id
// @desc    Get menu by ID
// @access  Public
router.get('/:id', menuController.getMenuById);

// @route   GET /api/menus/user/menus
// @desc    Get user menus based on role permissions
// @access  Private
router.get('/user/menus', authenticateToken, menuController.getUserMenus);

// @route   GET /api/menus/role/:roleId/permissions
// @desc    Get menu permissions for a specific role
// @access  Private
router.get('/role/:roleId/permissions', authenticateToken, menuController.getRoleMenuPermissions);

// @route   POST /api/menus
// @desc    Create new menu
// @access  Private (Admin only)
router.post('/', authenticateToken, menuController.createMenu);

// @route   PUT /api/menus/:id
// @desc    Update menu
// @access  Private (Admin only)
router.put('/:id', authenticateToken, menuController.updateMenu);

// @route   DELETE /api/menus/:id
// @desc    Delete menu
// @access  Private (Admin only)
router.delete('/:id', authenticateToken, menuController.deleteMenu);

// @route   POST /api/menus/assign-role
// @desc    Assign menu permissions to role
// @access  Private (Admin only)
router.post('/assign-role', authenticateToken, menuController.assignMenuToRole);

module.exports = router;