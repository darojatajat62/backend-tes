const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menu.controller');
const { authenticateToken } = require('../middleware/auth');


router.get('/', menuController.getMenus);
router.get('/tree', menuController.getMenuTree);
router.get('/:id', menuController.getMenuById);
router.get('/user/menus', authenticateToken, menuController.getUserMenus);
router.get('/role/:roleId/permissions', authenticateToken, menuController.getRoleMenuPermissions);
router.post('/', authenticateToken, menuController.createMenu);
router.put('/:id', authenticateToken, menuController.updateMenu);
router.delete('/:id', authenticateToken, menuController.deleteMenu);
router.post('/assign-role', authenticateToken, menuController.assignMenuToRole);

module.exports = router;