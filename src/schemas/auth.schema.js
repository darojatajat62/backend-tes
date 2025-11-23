// src/schemas/auth.schema.js
const { z } = require('zod');

const loginSchema = z.object({
  username: z.string()
    .min(3, 'Username must be at least 3 characters')
    .max(50, 'Username must be less than 50 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers and underscores'),
  password: z.string()
    .min(6, 'Password must be at least 6 characters')
    .max(100, 'Password must be less than 100 characters')
});

const roleSelectionSchema = z.object({
  roleId: z.string().uuid('Invalid role ID format')
});

const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required')
});

const logoutSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required').optional()
});

module.exports = {
  loginSchema,
  roleSelectionSchema,
  refreshTokenSchema,
  logoutSchema
};