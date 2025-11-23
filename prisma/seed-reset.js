// prisma/seed-reset.js (alternatif)
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Resetting database...');
  
  // Hapus data dalam urutan yang benar (menghindari constraint violation)
  await prisma.roleMenu.deleteMany();
  await prisma.userRole.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.menu.deleteMany();
  await prisma.role.deleteMany();
  await prisma.user.deleteMany();

  console.log('✅ Database reset complete');
  
  // Lanjutkan dengan seed normal...
  // (gunakan kode seed di atas)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());