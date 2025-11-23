// src/services/role.service.js
const { z } = require('zod');
const { prisma } = require('../utils/prisma');
const { 
  createRoleSchema, 
  updateRoleSchema, 
  updatePermissionsSchema 
} = require('../schemas/role.schema');

class RoleService {
  constructor() {}

  async getRoles() {
    try {
      const roles = await prisma.role.findMany({
        where: { isActive: true },
        include: {
          _count: {
            select: {
              userRoles: true,
              roleMenus: true
            }
          }
        },
        orderBy: { name: 'asc' }
      });

      return {
        success: true,
        data: roles
      };

    } catch (error) {
      console.error('Get roles service error:', error);
      throw error;
    }
  }

  async getRoleById(id) {
    try {
      const role = await prisma.role.findUnique({
        where: { id },
        include: {
          _count: {
            select: {
              userRoles: true,
              roleMenus: true
            }
          },
          roleMenus: {
            include: {
              menu: true
            }
          }
        }
      });

      if (!role) {
        throw new Error('Role not found');
      }

      return {
        success: true,
        data: role
      };

    } catch (error) {
      console.error('Get role by ID service error:', error);
      throw error;
    }
  }

  async createRole(roleData) {
    try {
      const validatedData = createRoleSchema.parse(roleData);

      // Check if role name already exists
      const existingRole = await prisma.role.findUnique({
        where: { name: validatedData.name }
      });

      if (existingRole) {
        throw new Error('Role name already exists');
      }

      const role = await prisma.role.create({
        data: validatedData
      });

      return {
        success: true,
        message: 'Role created successfully',
        data: role
      };

    } catch (error) {
      console.error('Create role service error:', error);
      throw error;
    }
  }

  async updateRole(id, roleData) {
    try {
      const validatedData = updateRoleSchema.parse(roleData);

      const existingRole = await prisma.role.findUnique({
        where: { id }
      });

      if (!existingRole) {
        throw new Error('Role not found');
      }

      // Check if name is being changed and if it already exists
      if (validatedData.name && validatedData.name !== existingRole.name) {
        const roleWithSameName = await prisma.role.findUnique({
          where: { name: validatedData.name }
        });

        if (roleWithSameName) {
          throw new Error('Role name already exists');
        }
      }

      const role = await prisma.role.update({
        where: { id },
        data: validatedData
      });

      return {
        success: true,
        message: 'Role updated successfully',
        data: role
      };

    } catch (error) {
      console.error('Update role service error:', error);
      throw error;
    }
  }

  async deleteRole(id) {
    try {
      const existingRole = await prisma.role.findUnique({
        where: { id },
        include: {
          _count: {
            select: {
              userRoles: true
            }
          }
        }
      });

      if (!existingRole) {
        throw new Error('Role not found');
      }

      // Check if role has users assigned
      if (existingRole._count.userRoles > 0) {
        throw new Error('Cannot delete role with assigned users');
      }

      await prisma.role.delete({
        where: { id }
      });

      return {
        success: true,
        message: 'Role deleted successfully'
      };

    } catch (error) {
      console.error('Delete role service error:', error);
      throw error;
    }
  }

  async getRolePermissions(roleId) {
    try {
      const role = await prisma.role.findUnique({
        where: { id: roleId },
        include: {
          roleMenus: {
            include: {
              menu: {
                include: {
                  children: {
                    where: { isActive: true },
                    orderBy: { sortOrder: 'asc' }
                  }
                }
              }
            }
          }
        }
      });

      if (!role) {
        throw new Error('Role not found');
      }

      return {
        success: true,
        data: role.roleMenus
      };

    } catch (error) {
      console.error('Get role permissions service error:', error);
      throw error;
    }
  }

  async updateRolePermissions(roleId, permissionsData) {
    try {
      const validatedData = updatePermissionsSchema.parse(permissionsData);

      const role = await prisma.role.findUnique({
        where: { id: roleId }
      });

      if (!role) {
        throw new Error('Role not found');
      }

      // Update permissions in transaction
      await prisma.$transaction(async (tx) => {
        // Delete existing permissions
        await tx.roleMenu.deleteMany({
          where: { roleId: roleId }
        });

        // Create new permissions
        if (validatedData.permissions.length > 0) {
          await tx.roleMenu.createMany({
            data: validatedData.permissions.map(permission => ({
              roleId: roleId,
              menuId: permission.menuId,
              canView: permission.canView,
              canCreate: permission.canCreate,
              canEdit: permission.canEdit,
              canDelete: permission.canDelete
            }))
          });
        }
      });

      return {
        success: true,
        message: 'Role permissions updated successfully'
      };

    } catch (error) {
      console.error('Update role permissions service error:', error);
      throw error;
    }
  }

  async getRoleUsers(roleId) {
    try {
      const role = await prisma.role.findUnique({
        where: { id: roleId },
        include: {
          userRoles: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  email: true,
                  isActive: true,
                  createdAt: true
                }
              }
            }
          }
        }
      });

      if (!role) {
        throw new Error('Role not found');
      }

      const users = role.userRoles.map(ur => ur.user);

      return {
        success: true,
        data: users
      };

    } catch (error) {
      console.error('Get role users service error:', error);
      throw error;
    }
  }

  async assignRoleToUser(userId, roleId) {
    try {
      // Check if user exists
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Check if role exists
      const role = await prisma.role.findUnique({
        where: { id: roleId }
      });

      if (!role) {
        throw new Error('Role not found');
      }

      // Check if assignment already exists
      const existingAssignment = await prisma.userRole.findUnique({
        where: {
          userId_roleId: {
            userId,
            roleId
          }
        }
      });

      if (existingAssignment) {
        throw new Error('User already has this role');
      }

      const userRole = await prisma.userRole.create({
        data: {
          userId,
          roleId
        },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              email: true
            }
          },
          role: true
        }
      });

      return {
        success: true,
        message: 'Role assigned to user successfully',
        data: userRole
      };

    } catch (error) {
      console.error('Assign role to user service error:', error);
      throw error;
    }
  }

  async removeRoleFromUser(userId, roleId) {
    try {
      const userRole = await prisma.userRole.findUnique({
        where: {
          userId_roleId: {
            userId,
            roleId
          }
        }
      });

      if (!userRole) {
        throw new Error('Role assignment not found');
      }

      await prisma.userRole.delete({
        where: {
          userId_roleId: {
            userId,
            roleId
          }
        }
      });

      return {
        success: true,
        message: 'Role removed from user successfully'
      };

    } catch (error) {
      console.error('Remove role from user service error:', error);
      throw error;
    }
  }

  async getUserRoles(userId) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          userRoles: {
            include: {
              role: true
            }
          }
        }
      });

      if (!user) {
        throw new Error('User not found');
      }

      const roles = user.userRoles.map(ur => ur.role);

      return {
        success: true,
        data: roles
      };

    } catch (error) {
      console.error('Get user roles service error:', error);
      throw error;
    }
  }

  // Helper method untuk mendapatkan role statistics
  async getRoleStatistics() {
    try {
      const roles = await prisma.role.findMany({
        where: { isActive: true },
        include: {
          _count: {
            select: {
              userRoles: true,
              roleMenus: true
            }
          }
        }
      });

      const statistics = {
        totalRoles: roles.length,
        totalUsers: roles.reduce((sum, role) => sum + role._count.userRoles, 0),
        rolesWithUsers: roles.filter(role => role._count.userRoles > 0).length,
        rolesWithPermissions: roles.filter(role => role._count.roleMenus > 0).length
      };

      return {
        success: true,
        data: statistics
      };

    } catch (error) {
      console.error('Get role statistics service error:', error);
      throw error;
    }
  }
}

module.exports = new RoleService();