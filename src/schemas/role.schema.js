// src/schemas/role.schema.js
const { z } = require('zod');

const createRoleSchema = z.object({
  name: z.string()
    .min(1, 'Role name is required')
    .max(50, 'Role name must be less than 50 characters')
    .regex(/^[a-zA-Z0-9_ ]+$/, 'Role name can only contain letters, numbers, spaces and underscores'),
  description: z.string()
    .max(255, 'Description must be less than 255 characters')
    .optional()
    .nullable(),
  isActive: z.boolean().default(true)
});

const updateRoleSchema = createRoleSchema.partial();

const roleIdSchema = z.object({
  id: z.string().uuid('Invalid role ID format')
});

const permissionSchema = z.object({
  menuId: z.string().uuid('Invalid menu ID format'),
  canView: z.boolean().default(false),
  canCreate: z.boolean().default(false),
  canEdit: z.boolean().default(false),
  canDelete: z.boolean().default(false)
});

const updatePermissionsSchema = z.object({
  permissions: z.array(permissionSchema)
});

module.exports = {
  createRoleSchema,
  updateRoleSchema,
  roleIdSchema,
  updatePermissionsSchema
};