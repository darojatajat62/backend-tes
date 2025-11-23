// src/middleware/auth.js
const jwt = require('jsonwebtoken');
const { prisma } = require('../utils/prisma');

const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    console.log('Verifying token...');
    
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    console.log('Decoded token:', decoded);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        userRoles: {
          include: {
            role: true
          }
        }
      }
    });

    if (!user) {
      console.log('User not found:', decoded.userId);
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.isActive) {
      console.log('User inactive:', user.username);
      return res.status(401).json({
        success: false,
        message: 'User account is inactive'
      });
    }

    console.log('User found:', user.username);

    // Find the current role from token
    const currentRole = user.userRoles.find(ur => ur.roleId === decoded.roleId)?.role;
    if (!currentRole) {
      console.log('Role not found in token, using first available role');
      // If role in token not found, use first available role
      const firstRole = user.userRoles[0]?.role;
      if (!firstRole) {
        return res.status(401).json({
          success: false,
          message: 'No valid role found'
        });
      }
      req.currentRole = firstRole;
    } else {
      req.currentRole = currentRole;
    }

    req.user = user;

    console.log('Authentication successful. User:', user.username, 'Role:', req.currentRole.name);
    next();
  } catch (error) {
    console.error('Auth middleware error:', error.message);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(403).json({
        success: false,
        message: 'Invalid token'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(403).json({
        success: false,
        message: 'Token expired'
      });
    }

    return res.status(403).json({
      success: false,
      message: 'Authentication failed'
    });
  }
};

module.exports = { authenticateToken };