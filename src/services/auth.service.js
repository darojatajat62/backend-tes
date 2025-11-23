// src/services/auth.service.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const { prisma } = require('../utils/prisma');
const { 
  loginSchema, 
  roleSelectionSchema, 
  refreshTokenSchema 
} = require('../schemas/auth.schema');

class AuthService {
  constructor() {
    // Environment variables validation
    this.validateEnvironment();
  }

  validateEnvironment() {
    const requiredEnvVars = [
      'ACCESS_TOKEN_SECRET',
      'REFRESH_TOKEN_SECRET'
    ];

    const missing = requiredEnvVars.filter(envVar => !process.env[envVar]);
    if (missing.length > 0) {
      throw new Error(`Missing environment variables: ${missing.join(', ')}`);
    }
  }

  async login(loginData) {
    try {
      const validatedData = loginSchema.parse(loginData);
      
      const user = await prisma.user.findUnique({
        where: { username: validatedData.username },
        include: {
          userRoles: {
            include: {
              role: true
            }
          }
        }
      });

      if (!user) {
        throw new Error('Invalid credentials');
      }

      if (!user.isActive) {
        throw new Error('Account is inactive');
      }

      const isPasswordValid = await bcrypt.compare(
        validatedData.password, 
        user.password
      );

      if (!isPasswordValid) {
        throw new Error('Invalid credentials');
      }

      if (!user.userRoles || user.userRoles.length === 0) {
        throw new Error('User has no assigned roles');
      }

      const defaultRole = user.userRoles[0].role;
      const tokens = await this.generateTokens(user.id, defaultRole.id);

      const result = {
        success: true,
        message: 'Login successful',
        tokens,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: {
            id: defaultRole.id,
            name: defaultRole.name,
            description: defaultRole.description
          }
        },
        requiresRoleSelection: false,
        availableRoles: []
      };

      if (user.userRoles.length > 1) {
        result.requiresRoleSelection = true;
        result.availableRoles = user.userRoles.map(ur => ({
          id: ur.role.id,
          name: ur.role.name,
          description: ur.role.description
        }));
        result.message = 'Login successful. Multiple roles available.';
      }

      return result;

    } catch (error) {
      console.error('Login service error:', error);
      throw error;
    }
  }

  async selectRole(userId, roleData) {
    try {
      const validatedData = roleSelectionSchema.parse(roleData);

      const userRole = await prisma.userRole.findFirst({
        where: {
          userId,
          roleId: validatedData.roleId
        },
        include: {
          user: true,
          role: true
        }
      });

      if (!userRole) {
        throw new Error('Invalid role selection');
      }

      if (!userRole.user.isActive) {
        throw new Error('User account is inactive');
      }

      const tokens = await this.generateTokens(userId, validatedData.roleId);

      return {
        success: true,
        message: 'Role selected successfully',
        tokens,
        user: {
          id: userRole.user.id,
          username: userRole.user.username,
          email: userRole.user.email,
          role: {
            id: userRole.role.id,
            name: userRole.role.name,
            description: userRole.role.description
          }
        }
      };

    } catch (error) {
      console.error('Role selection service error:', error);
      throw error;
    }
  }

  async refreshToken(refreshTokenData) {
    try {
      const validatedData = refreshTokenSchema.parse(refreshTokenData);

      const refreshToken = await prisma.refreshToken.findFirst({
        where: { token: validatedData.refreshToken },
        include: { 
          user: {
            include: {
              userRoles: {
                include: {
                  role: true
                }
              }
            }
          }
        }
      });

      if (!refreshToken) {
        throw new Error('Invalid refresh token');
      }

      if (refreshToken.expiresAt < new Date()) {
        await prisma.refreshToken.delete({
          where: { id: refreshToken.id }
        });
        throw new Error('Refresh token expired');
      }

      const defaultRole = refreshToken.user.userRoles[0]?.role;
      if (!defaultRole) {
        throw new Error('No active role found');
      }

      const tokens = await this.generateTokens(
        refreshToken.userId, 
        defaultRole.id
      );

      await prisma.refreshToken.delete({
        where: { id: refreshToken.id }
      });

      return {
        success: true,
        tokens
      };

    } catch (error) {
      console.error('Refresh token service error:', error);
      throw error;
    }
  }

  async generateTokens(userId, roleId) {
    if (!userId || !roleId) {
      throw new Error('User ID and Role ID are required');
    }

    const accessToken = jwt.sign(
      { userId, roleId },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: process.env.ACCESS_TOKEN_EXPIRY || '15m' }
    );

    const refreshToken = jwt.sign(
      { userId },
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: process.env.REFRESH_TOKEN_EXPIRY || '7d' }
    );

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await prisma.refreshToken.create({
      data: {
        userId,
        token: refreshToken,
        expiresAt
      }
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: 15 * 60 * 1000 // 15 minutes in milliseconds
    };
  }

  async logout(refreshToken) {
    try {
      if (refreshToken) {
        await prisma.refreshToken.deleteMany({
          where: { token: refreshToken }
        });
      }

      return {
        success: true,
        message: 'Logout successful'
      };

    } catch (error) {
      console.error('Logout service error:', error);
      throw error;
    }
  }

  async switchRole(userId, roleId) {
    try {
      const userRole = await prisma.userRole.findFirst({
        where: {
          userId,
          roleId
        },
        include: {
          role: true
        }
      });

      if (!userRole) {
        throw new Error('Invalid role selection');
      }

      const tokens = await this.generateTokens(userId, roleId);

      return {
        success: true,
        message: 'Role switched successfully',
        tokens,
        role: {
          id: userRole.role.id,
          name: userRole.role.name,
          description: userRole.role.description
        }
      };

    } catch (error) {
      console.error('Switch role service error:', error);
      throw error;
    }
  }
}

module.exports = new AuthService();