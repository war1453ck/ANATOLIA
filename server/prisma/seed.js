const path = require('path');
const fs = require('fs');
const envPath = fs.existsSync(path.join(__dirname, '..', '..', '.env'))
  ? path.join(__dirname, '..', '..', '.env')
  : path.join(__dirname, '..', '.env');
require('dotenv').config({ path: envPath });
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_DEFAULT_EMAIL || 'admin@anatoliad.com';
  const password = process.env.ADMIN_DEFAULT_PASSWORD || 'Admin123!';
  const role = 'admin';

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Admin user ${email} already exists.`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.create({ data: { email, passwordHash, role } });
  console.log(`Admin user ${email} created with the provided password.`);
}

main()
  .catch((err) => {
    console.error('Seeding failed', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
