// ============================================================================
// PRISMA SEED — creates admin, inspector, demo user + sample extinguishers
// Run with: npm run seed
// ============================================================================
import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function upsertUser(data: {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  role: 'ADMIN' | 'INSPECTOR' | 'USER';
}) {
  const hash = await bcrypt.hash(data.password, 10);
  const fullName = `${data.firstName} ${data.lastName}`;

  // Use raw SQL to handle legacy NOT NULL columns (fullName, nationalId, etc.)
  await pool.query(
    `INSERT INTO "Customer" ("email", "firstName", "lastName", "fullName", "password", "role",
      "nationalId", "phoneNumber", "physicalAddress", "createdAt", "updatedAt")
     VALUES ($1, $2, $3, $4, $5, $6::"Role", $7, $8, $9, NOW(), NOW())
     ON CONFLICT ("email") DO UPDATE SET
       "firstName" = EXCLUDED."firstName",
       "lastName" = EXCLUDED."lastName",
       "fullName" = EXCLUDED."fullName",
       "password" = EXCLUDED."password",
       "role" = EXCLUDED."role",
       "updatedAt" = NOW()`,
    [data.email, data.firstName, data.lastName, fullName, hash, data.role,
     `ID-${data.email}`, '0000000000', 'N/A'],
  );

  return prisma.user.findUnique({ where: { email: data.email } });
}

async function main() {
  const adminPass = process.env.ADMIN_PASSWORD || 'Admin@12345';
  const admin = await upsertUser({
    email: process.env.ADMIN_EMAIL || 'admin@example.com',
    firstName: process.env.ADMIN_FIRST_NAME || 'Super',
    lastName: process.env.ADMIN_LAST_NAME || 'Admin',
    password: adminPass,
    role: 'ADMIN',
  });
  console.log(`Admin ready -> ${admin?.email} / ${adminPass}`);

  await upsertUser({
    email: 'user@example.com',
    firstName: 'Demo',
    lastName: 'User',
    password: 'User@12345',
    role: 'USER',
  });
  console.log('Demo user -> user@example.com / User@12345');

  await upsertUser({
    email: 'inspector@example.com',
    firstName: 'Demo',
    lastName: 'Inspector',
    password: 'Inspector@12345',
    role: 'INSPECTOR',
  });
  console.log('Inspector -> inspector@example.com / Inspector@12345');

  const count = await prisma.extinguisher.count();
  if (count === 0) {
    await prisma.extinguisher.createMany({
      data: [
        {
          serialNumber: 'SN-001',
          location: 'Building A - Floor 1',
          type: 'CO2',
          size: '5kg',
          status: 'ACTIVE',
          installationDate: new Date('2024-01-15'),
          expiryDate: new Date('2026-12-31'),
        },
        {
          serialNumber: 'SN-002',
          location: 'Building B - Reception',
          type: 'Foam',
          size: '6L',
          status: 'ACTIVE',
          installationDate: new Date('2024-06-01'),
          expiryDate: new Date('2026-06-01'),
        },
        {
          serialNumber: 'SN-003',
          location: 'Warehouse C',
          type: 'Dry Powder',
          size: '9kg',
          status: 'MAINTENANCE_REQUIRED',
          installationDate: new Date('2023-03-10'),
          expiryDate: new Date('2025-03-10'),
        },
      ],
    });
    console.log('Sample extinguishers inserted');
  }

  console.log('Seed finished.');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); await pool.end(); });
