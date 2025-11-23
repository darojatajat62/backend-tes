// src/services/menu.service.js
const { z } = require('zod');
const { prisma } = require('../utils/prisma');
const { 
  createMenuSchema, 
  updateMenuSchema, 
  assignMenuToRoleSchema 
} = require('../schemas/menu.schema');

class MenuService {
  constructor() {}

  async getMenus() {
    try {
      const menus = await prisma.menu.findMany({
        where: { isActive: true },
        include: {
          children: {
            where: { isActive: true },
            orderBy: { sortOrder: 'asc' },
            include: {
              children: {
                where: { isActive: true },
                orderBy: { sortOrder: 'asc' }
              }
            }
          }
        },
        orderBy: { sortOrder: 'asc' }
      });

      // Filter only root level menus
      const rootMenus = menus.filter(menu => !menu.parentId);

      return {
        success: true,
        data: rootMenus
      };

    } catch (error) {
      console.error('Get menus service error:', error);
      throw error;
    }
  }

  async getMenuTree() {
    try {
      const buildMenuTree = async (parentId = null) => {
        const menus = await prisma.menu.findMany({
          where: { 
            parentId,
            isActive: true 
          },
          orderBy: { sortOrder: 'asc' }
        });

        const menuTree = await Promise.all(
          menus.map(async (menu) => ({
            ...menu,
            children: await buildMenuTree(menu.id)
          }))
        );

        return menuTree;
      };

      const menuTree = await buildMenuTree();

      return {
        success: true,
        data: menuTree
      };

    } catch (error) {
      console.error('Get menu tree service error:', error);
      throw error;
    }
  }

  async getMenuById(id) {
    try {
      const menu = await prisma.menu.findUnique({
        where: { id },
        include: {
          children: {
            where: { isActive: true },
            orderBy: { sortOrder: 'asc' }
          },
          parent: true
        }
      });

      if (!menu) {
        throw new Error('Menu not found');
      }

      return {
        success: true,
        data: menu
      };

    } catch (error) {
      console.error('Get menu by ID service error:', error);
      throw error;
    }
  }

  async getUserMenus(user, currentRole) {
    try {
      if (!user || !currentRole) {
        throw new Error('Authentication required');
      }

      const roleId = currentRole.id;

      console.log(`Getting menus for role: ${currentRole.name} (${roleId})`);

      // Step 1: Get all menu IDs that the role can view
      const roleMenuPermissions = await prisma.roleMenu.findMany({
        where: { 
          roleId,
          canView: true 
        },
        select: {
          menuId: true,
          canView: true,
          canCreate: true,
          canEdit: true,
          canDelete: true
        }
      });

      console.log(`Role has view permission for ${roleMenuPermissions.length} menus`);

      if (roleMenuPermissions.length === 0) {
        return {
          success: true,
          data: [],
          message: 'No menus available for this role'
        };
      }

      const allowedMenuIds = roleMenuPermissions.map(rm => rm.menuId);
      const permissionMap = new Map();
      roleMenuPermissions.forEach(rm => {
        permissionMap.set(rm.menuId, {
          canView: rm.canView,
          canCreate: rm.canCreate,
          canEdit: rm.canEdit,
          canDelete: rm.canDelete
        });
      });

      // Step 2: Get all active menus that user has permission to view
      const allowedMenus = await prisma.menu.findMany({
        where: { 
          id: { in: allowedMenuIds },
          isActive: true 
        },
        include: {
          children: {
            where: { 
              id: { in: allowedMenuIds },
              isActive: true 
            },
            orderBy: { sortOrder: 'asc' },
            include: {
              children: {
                where: { 
                  id: { in: allowedMenuIds },
                  isActive: true 
                },
                orderBy: { sortOrder: 'asc' }
              }
            }
          }
        },
        orderBy: { sortOrder: 'asc' }
      });

      // Step 3: Build hierarchical menu structure
      const buildFilteredMenuTree = (parentId = null) => {
        const menus = allowedMenus
          .filter(menu => menu.parentId === parentId)
          .map(menu => ({
            id: menu.id,
            name: menu.name,
            path: menu.path,
            icon: menu.icon,
            sortOrder: menu.sortOrder,
            permissions: permissionMap.get(menu.id) || {
              canView: false,
              canCreate: false,
              canEdit: false,
              canDelete: false
            },
            children: buildFilteredMenuTree(menu.id)
          }))
          .sort((a, b) => a.sortOrder - b.sortOrder);

        return menus;
      };

      const userMenus = buildFilteredMenuTree();

      console.log(`Built menu tree with ${userMenus.length} root menus for user`);
      
      return {
        success: true,
        data: userMenus
      };

    } catch (error) {
      console.error('Get user menus service error:', error);
      throw error;
    }
  }

  async getRoleMenuPermissions(roleId) {
    try {
      const role = await prisma.role.findUnique({
        where: { id: roleId }
      });

      if (!role) {
        throw new Error('Role not found');
      }

      const roleMenus = await prisma.roleMenu.findMany({
        where: { roleId },
        include: {
          menu: {
            select: {
              id: true,
              name: true,
              path: true,
              icon: true,
              isActive: true
            }
          }
        },
        orderBy: { menu: { sortOrder: 'asc' } }
      });

      return {
        success: true,
        data: roleMenus
      };

    } catch (error) {
      console.error('Get role menu permissions service error:', error);
      throw error;
    }
  }

  async createMenu(menuData) {
    try {
      const validatedData = createMenuSchema.parse(menuData);

      // Check if parent exists if parentId is provided
      if (validatedData.parentId) {
        const parentMenu = await prisma.menu.findUnique({
          where: { id: validatedData.parentId }
        });
        
        if (!parentMenu) {
          throw new Error('Parent menu not found');
        }
      }

      const menu = await prisma.menu.create({
        data: validatedData
      });

      return {
        success: true,
        message: 'Menu created successfully',
        data: menu
      };

    } catch (error) {
      console.error('Create menu service error:', error);
      throw error;
    }
  }

  async updateMenu(id, menuData) {
    try {
      const validatedData = updateMenuSchema.parse(menuData);

      // Check if menu exists
      const existingMenu = await prisma.menu.findUnique({
        where: { id }
      });

      if (!existingMenu) {
        throw new Error('Menu not found');
      }

      // Check if parent exists if parentId is provided
      if (validatedData.parentId) {
        const parentMenu = await prisma.menu.findUnique({
          where: { id: validatedData.parentId }
        });
        
        if (!parentMenu) {
          throw new Error('Parent menu not found');
        }

        // Prevent circular reference
        if (validatedData.parentId === id) {
          throw new Error('Menu cannot be its own parent');
        }
      }

      const menu = await prisma.menu.update({
        where: { id },
        data: validatedData
      });

      return {
        success: true,
        message: 'Menu updated successfully',
        data: menu
      };

    } catch (error) {
      console.error('Update menu service error:', error);
      throw error;
    }
  }

  async deleteMenu(id) {
    try {
      // Check if menu exists
      const existingMenu = await prisma.menu.findUnique({
        where: { id }
      });

      if (!existingMenu) {
        throw new Error('Menu not found');
      }

      // Check if menu has children
      const childMenus = await prisma.menu.findMany({
        where: { parentId: id }
      });

      if (childMenus.length > 0) {
        throw new Error('Cannot delete menu with child menus');
      }

      // Check if menu is assigned to any roles
      const roleMenus = await prisma.roleMenu.findMany({
        where: { menuId: id }
      });

      if (roleMenus.length > 0) {
        // Soft delete by setting isActive to false
        await prisma.menu.update({
          where: { id },
          data: { isActive: false }
        });

        return {
          success: true,
          message: 'Menu deactivated successfully (has role assignments)'
        };
      }

      // Hard delete if no role assignments
      await prisma.menu.delete({
        where: { id }
      });

      return {
        success: true,
        message: 'Menu deleted successfully'
      };

    } catch (error) {
      console.error('Delete menu service error:', error);
      throw error;
    }
  }

  async assignMenuToRole(assignmentData) {
    try {
      const validatedData = assignMenuToRoleSchema.parse(assignmentData);

      // Check if role exists
      const role = await prisma.role.findUnique({
        where: { id: validatedData.roleId }
      });

      if (!role) {
        throw new Error('Role not found');
      }

      // Check if menu exists
      const menu = await prisma.menu.findUnique({
        where: { id: validatedData.menuId }
      });

      if (!menu) {
        throw new Error('Menu not found');
      }

      const roleMenu = await prisma.roleMenu.upsert({
        where: {
          roleId_menuId: {
            roleId: validatedData.roleId,
            menuId: validatedData.menuId
          }
        },
        update: {
          canView: validatedData.canView,
          canCreate: validatedData.canCreate,
          canEdit: validatedData.canEdit,
          canDelete: validatedData.canDelete
        },
        create: validatedData
      });

      return {
        success: true,
        message: 'Menu assigned to role successfully',
        data: roleMenu
      };

    } catch (error) {
      console.error('Assign menu to role service error:', error);
      throw error;
    }
  }

  // Helper method untuk mendapatkan semua menu dengan struktur tree
  async getAllMenusWithTree() {
    try {
      const menus = await prisma.menu.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' }
      });

      const buildTree = (parentId = null) => {
        return menus
          .filter(menu => menu.parentId === parentId)
          .map(menu => ({
            ...menu,
            children: buildTree(menu.id)
          }));
      };

      return buildTree();
    } catch (error) {
      console.error('Get all menus with tree service error:', error);
      throw error;
    }
  }

  // Helper method untuk memvalidasi menu hierarchy
  async validateMenuHierarchy(menuId, potentialParentId) {
    if (!potentialParentId) return true;

    // Prevent self-reference
    if (menuId === potentialParentId) {
      return false;
    }

    // Check for circular reference
    let currentParentId = potentialParentId;
    const visited = new Set([menuId]);

    while (currentParentId) {
      if (visited.has(currentParentId)) {
        return false; // Circular reference detected
      }
      visited.add(currentParentId);

      const parentMenu = await prisma.menu.findUnique({
        where: { id: currentParentId },
        select: { parentId: true }
      });

      if (!parentMenu) break;
      currentParentId = parentMenu.parentId;
    }

    return true;
  }
}

module.exports = new MenuService();