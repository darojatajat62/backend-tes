// src/schemas/menu.schema.js
const { z } = require('zod');

const createMenuSchema = z.object({
  name: z.string()
    .min(1, 'Menu name is required')
    .max(100, 'Menu name must be less than 100 characters'),
  path: z.string()
    .max(255, 'Path must be less than 255 characters')
    .optional()
    .nullable(),
  icon: z.string()
    .max(50, 'Icon must be less than 50 characters')
    .optional()
    .nullable(),
  parentId: z.string()
    .uuid('Invalid parent ID format')
    .optional()
    .nullable(),
  sortOrder: z.number()
    .int('Sort order must be an integer')
    .min(0, 'Sort order must be at least 0')
    .default(0),
  isActive: z.boolean().default(true)
});

const updateMenuSchema = createMenuSchema
  .partial()
  .extend({
    name: z.string()
      .min(1, 'Menu name is required')
      .max(100, 'Menu name must be less than 100 characters')
      .optional()
  });

const assignMenuToRoleSchema = z.object({
  roleId: z.string().uuid('Invalid role ID format'),
  menuId: z.string().uuid('Invalid menu ID format'),
  canView: z.boolean().default(false),
  canCreate: z.boolean().default(false),
  canEdit: z.boolean().default(false),
  canDelete: z.boolean().default(false)
});

const menuIdSchema = z.object({
  id: z.string().uuid('Invalid menu ID format')
});

module.exports = {
  createMenuSchema,
  updateMenuSchema,
  assignMenuToRoleSchema,
  menuIdSchema
};