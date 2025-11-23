const express = require('express');
const router = express.Router();
const roleController = require('../controllers/role.controller');
const { authenticateToken } = require('../middleware/auth');


router.use(authenticateToken);
router.get('/', roleController.getRoles);
router.get('/:id', roleController.getRoleById);
router.post('/', roleController.createRole);
router.put('/:id', roleController.updateRole);
router.delete('/:id', roleController.deleteRole);
router.get('/:id/permissions', roleController.getRolePermissions);
router.put('/:id/permissions', roleController.updateRolePermissions);
router.get('/:id/users', roleController.getRoleUsers);
module.exports = router;