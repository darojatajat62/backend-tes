// src/routes/role.js
const express = require('express');
const router = express.Router();
const roleController = require('../controllers/role.controller');
const { authenticateToken } = require('../middleware/auth');

// Apply authentication to all routes
router.use(authenticateToken);

// Get all roles
router.get('/', roleController.getRoles);

// Get role by ID
router.get('/:id', roleController.getRoleById);

// Create new role - sementara tanpa authorize dulu
router.post('/', roleController.createRole);

// Update role - sementara tanpa authorize dulu
router.put('/:id', roleController.updateRole);

// Delete role - sementara tanpa authorize dulu
router.delete('/:id', roleController.deleteRole);

// Get role permissions
router.get('/:id/permissions', roleController.getRolePermissions);

// Update role permissions - sementara tanpa authorize dulu
router.put('/:id/permissions', roleController.updateRolePermissions);

// Get role users
router.get('/:id/users', roleController.getRoleUsers);

module.exports = router;