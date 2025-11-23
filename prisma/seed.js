// prisma/seed.js
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Starting database seed...');

  try {
    // Create roles
    console.log('📝 Creating roles...');
    const adminRole = await prisma.role.upsert({
      where: { name: 'Administrator' },
      update: {},
      create: {
        name: 'Administrator',
        description: 'System administrator with full access'
      }
    });

    const managerRole = await prisma.role.upsert({
      where: { name: 'Manager' },
      update: {},
      create: {
        name: 'Manager',
        description: 'Department manager'
      }
    });

    const userRole = await prisma.role.upsert({
      where: { name: 'User' },
      update: {},
      create: {
        name: 'User',
        description: 'Regular user'
      }
    });

    console.log('✅ Roles created successfully');

    // Create admin user
    console.log('👤 Creating admin user...');
    const hashedPassword = await bcrypt.hash('admin123', 12);
    const adminUser = await prisma.user.upsert({
      where: { username: 'admin' },
      update: {},
      create: {
        username: 'admin',
        password: hashedPassword,
        email: 'admin@company.com',
        userRoles: {
          create: [
            { roleId: adminRole.id },
            { roleId: managerRole.id }
          ]
        }
      }
    });

    console.log('✅ Admin user created successfully');

    // Create menus based on the provided structure
    console.log('📋 Creating menu structure...');
    const menus = [
      // Menu 1 and its children
      { name: 'Menu 1', sortOrder: 1 },
      { name: 'Menu 1.1', parent: 'Menu 1', sortOrder: 1 },
      { name: 'Menu 1.2', parent: 'Menu 1', sortOrder: 2 },
      { name: 'Menu 1.2.1', parent: 'Menu 1.2', sortOrder: 1 },
      { name: 'Menu 1.2.2', parent: 'Menu 1.2', sortOrder: 2 },
      { name: 'Menu 1.3', parent: 'Menu 1', sortOrder: 3 },
      { name: 'Menu 1.3.1', parent: 'Menu 1.3', sortOrder: 1 },
      
      // Menu 2 and its children
      { name: 'Menu 2', sortOrder: 2 },
      { name: 'Menu 2.1', parent: 'Menu 2', sortOrder: 1 },
      { name: 'Menu 2.2', parent: 'Menu 2', sortOrder: 2 },
      { name: 'Menu 2.2.1', parent: 'Menu 2.2', sortOrder: 1 },
      { name: 'Menu 2.2.2', parent: 'Menu 2.2', sortOrder: 2 },
      { name: 'Menu 2.2.2.1', parent: 'Menu 2.2.2', sortOrder: 1 },
      { name: 'Menu 2.2.2.2', parent: 'Menu 2.2.2', sortOrder: 2 },
      { name: 'Menu 2.2.3', parent: 'Menu 2.2', sortOrder: 3 },
      { name: 'Menu 2.3', parent: 'Menu 2', sortOrder: 3 },
      
      // Menu 3 and its children
      { name: 'Menu 3', sortOrder: 3 },
      { name: 'Menu 3.1', parent: 'Menu 3', sortOrder: 1 },
      { name: 'Menu 3.2', parent: 'Menu 3', sortOrder: 2 }
    ];

    const menuMap = new Map();

    // First, create all root menus (without parents)
    for (const menuData of menus) {
      if (!menuData.parent) {
        try {
          const menu = await prisma.menu.upsert({
            where: { name: menuData.name },
            update: { 
              sortOrder: menuData.sortOrder
            },
            create: {
              name: menuData.name,
              sortOrder: menuData.sortOrder
            }
          });
          menuMap.set(menuData.name, menu);
          console.log(`✅ Created root menu: ${menuData.name}`);
        } catch (error) {
          console.error(`❌ Error creating root menu ${menuData.name}:`, error.message);
        }
      }
    }

    // Then, create child menus with parent relationships
    for (const menuData of menus) {
      if (menuData.parent) {
        const parentMenu = menuMap.get(menuData.parent);
        if (parentMenu) {
          try {
            const menu = await prisma.menu.upsert({
              where: { name: menuData.name },
              update: { 
                parentId: parentMenu.id,
                sortOrder: menuData.sortOrder
              },
              create: {
                name: menuData.name,
                parentId: parentMenu.id,
                sortOrder: menuData.sortOrder
              }
            });
            menuMap.set(menuData.name, menu);
            console.log(`✅ Created child menu: ${menuData.name} -> ${menuData.parent}`);
          } catch (error) {
            console.error(`❌ Error creating child menu ${menuData.name}:`, error.message);
          }
        } else {
          console.error(`❌ Parent not found for: ${menuData.name}`);
        }
      }
    }

    console.log('✅ Menu structure created successfully');

    // Assign all menus to admin role
    console.log('🔗 Assigning menus to admin role...');
    const allMenus = await prisma.menu.findMany();
    console.log(`📊 Found ${allMenus.length} menus to assign`);
    
    let assignedCount = 0;
    for (const menu of allMenus) {
      try {
        await prisma.roleMenu.upsert({
          where: {
            roleId_menuId: {
              roleId: adminRole.id,
              menuId: menu.id
            }
          },
          update: {
            canView: true,
            canCreate: true,
            canEdit: true,
            canDelete: true
          },
          create: {
            roleId: adminRole.id,
            menuId: menu.id,
            canView: true,
            canCreate: true,
            canEdit: true,
            canDelete: true
          }
        });
        assignedCount++;
        console.log(`🔗 Assigned: ${menu.name}`);
      } catch (error) {
        console.error(`❌ Error assigning menu ${menu.name}:`, error.message);
      }
    }

    console.log(`✅ Successfully assigned ${assignedCount} menus to admin role`);

    // Create a regular user for testing
    console.log('👤 Creating regular user...');
    const userPassword = await bcrypt.hash('user123', 12);
    const regularUser = await prisma.user.upsert({
      where: { username: 'user' },
      update: {},
      create: {
        username: 'user',
        password: userPassword,
        email: 'user@company.com',
        userRoles: {
          create: [
            { roleId: userRole.id }
          ]
        }
      }
    });

    console.log('✅ Regular user created successfully');

    // Assign limited permissions to user role
    console.log('🔗 Assigning limited permissions to user role...');
    const userMenus = await prisma.menu.findMany({
      where: {
        OR: [
          { name: 'Menu 1' },
          { name: 'Menu 1.1' },
          { name: 'Menu 2' },
          { name: 'Menu 2.1' },
          { name: 'Menu 3' }
        ]
      }
    });

    for (const menu of userMenus) {
      await prisma.roleMenu.upsert({
        where: {
          roleId_menuId: {
            roleId: userRole.id,
            menuId: menu.id
          }
        },
        update: {
          canView: true,
          canCreate: false,
          canEdit: false,
          canDelete: false
        },
        create: {
          roleId: userRole.id,
          menuId: menu.id,
          canView: true,
          canCreate: false,
          canEdit: false,
          canDelete: false
        }
      });
    }

    console.log('✅ Limited permissions assigned to user role');

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n=== LOGIN CREDENTIALS ===');
    console.log('👑 Admin:');
    console.log('   Username: admin');
    console.log('   Password: admin123');
    console.log('   Roles: Administrator, Manager');
    console.log('\n👤 Regular User:');
    console.log('   Username: user');
    console.log('   Password: user123');
    console.log('   Role: User');
    console.log('\n=== MENU STRUCTURE ===');
    console.log(`📊 Total menus created: ${allMenus.length}`);
    console.log('🌳 Menu hierarchy matches the requested structure');

  } catch (error) {
    console.error('💥 Error during seeding:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error('💥 Fatal error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log('🔚 Database connection closed');
  });