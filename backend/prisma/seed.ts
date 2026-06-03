import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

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

  await pool.query(
    `
    INSERT INTO "Customer"
    (
      "email",
      "firstName",
      "lastName",
      "password",
      "role",
      "nationalId",
      "phoneNumber",
      "createdAt",
      "updatedAt"
    )
    VALUES
    (
      $1,
      $2,
      $3,
      $4,
      $5::"Role",
      $6,
      $7,
      NOW(),
      NOW()
    )
    ON CONFLICT ("email")
    DO UPDATE SET
      "firstName" = EXCLUDED."firstName",
      "lastName" = EXCLUDED."lastName",
      "password" = EXCLUDED."password",
      "role" = EXCLUDED."role",
      "updatedAt" = NOW()
    `,
    [
      data.email,
      data.firstName,
      data.lastName,
      hash,
      data.role,
      `ID-${data.email}`,
      '0000000000',
    ],
  );

  return prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });
}

async function main() {
  console.log('Starting seed...');

  // ==========================================================
  // USERS
  // ==========================================================

  const adminPassword =
    process.env.ADMIN_PASSWORD || 'Admin@12345';

  const admin = await upsertUser({
    email: process.env.ADMIN_EMAIL || 'admin@example.com',
    firstName: process.env.ADMIN_FIRST_NAME || 'Super',
    lastName: process.env.ADMIN_LAST_NAME || 'Admin',
    password: adminPassword,
    role: 'ADMIN',
  });

  console.log(
    `Admin ready -> ${admin?.email} / ${adminPassword}`,
  );

  const user = await upsertUser({
    email: 'user@example.com',
    firstName: 'Demo',
    lastName: 'User',
    password: 'User@12345',
    role: 'USER',
  });

  console.log(
    'Demo user -> user@example.com / User@12345',
  );

  const inspector = await upsertUser({
    email: 'inspector@example.com',
    firstName: 'Demo',
    lastName: 'Inspector',
    password: 'Inspector@12345',
    role: 'INSPECTOR',
  });

  console.log(
    'Inspector -> inspector@example.com / Inspector@12345',
  );

  if (!user || !admin || !inspector) {
    throw new Error('Failed to create users');
  }

  // ==========================================================
  // EXTINGUISHERS
  // ==========================================================

  await pool.query(
    `
    INSERT INTO "Extinguisher"
    (
      "serial_number",
      "location",
      "type",
      "size",
      "status",
      "installation_date",
      "expiry_date",
      "reminder_sent",
      "police_notified",
      "customerId",
      "createdAt",
      "updatedAt"
    )
    VALUES
    (
      'SN-001',
      'Building A - Floor 1',
      'CO2',
      '2.5 lbs.',
      'ACTIVE'::"ExtinguisherStatus",
      '2024-01-15',
      '2026-12-31',
      false,
      false,
      $1,
      NOW(),
      NOW()
    )
    ON CONFLICT ("serial_number") DO NOTHING
    `,
    [user.id],
  );

  await pool.query(
    `
    INSERT INTO "Extinguisher"
    (
      "serial_number",
      "location",
      "type",
      "size",
      "status",
      "installation_date",
      "expiry_date",
      "reminder_sent",
      "police_notified",
      "customerId",
      "createdAt",
      "updatedAt"
    )
    VALUES
    (
      'SN-002',
      'Building B - Reception',
      'FOAM',
      '5 lbs.',
      'ACTIVE'::"ExtinguisherStatus",
      '2024-06-01',
      '2026-06-01',
      false,
      false,
      $1,
      NOW(),
      NOW()
    )
    ON CONFLICT ("serial_number") DO NOTHING
    `,
    [user.id],
  );

  await pool.query(
    `
    INSERT INTO "Extinguisher"
    (
      "serial_number",
      "location",
      "type",
      "size",
      "status",
      "installation_date",
      "expiry_date",
      "reminder_sent",
      "police_notified",
      "customerId",
      "createdAt",
      "updatedAt"
    )
    VALUES
    (
      'SN-003',
      'Warehouse C',
      'DRY_CHEMICAL',
      '9 lbs.',
      'MAINTENANCE_REQUIRED'::"ExtinguisherStatus",
      '2023-03-10',
      '2025-03-10',
      false,
      false,
      $1,
      NOW(),
      NOW()
    )
    ON CONFLICT ("serial_number") DO NOTHING
    `,
    [user.id],
  );

  console.log('Sample extinguishers inserted');

  // ==========================================================
  // GET ONE EXTINGUISHER
  // ==========================================================

  const extinguisher =
    await prisma.extinguisher.findFirst();

  if (!extinguisher) {
    throw new Error(
      'No extinguisher found after insert',
    );
  }

  // ==========================================================
  // INSPECTION
  // ==========================================================

  const inspectionExists =
    await prisma.inspection.findFirst();

  if (!inspectionExists) {
    await prisma.inspection.create({
      data: {
        extinguisherId: extinguisher.id,
        scheduledById: admin.id,
        inspectorId: inspector.id,
        date: new Date(),
        time: '09:00',
      },
    });

    console.log('Sample inspection inserted');
  }

  // ==========================================================
  // MAINTENANCE
  // ==========================================================

  const maintenanceExists =
    await prisma.maintenance.findFirst();

  if (!maintenanceExists) {
    await prisma.maintenance.create({
      data: {
        extinguisherId: extinguisher.id,
        inspectorId: inspector.id,
        actionTaken: 'Pressure check and refill',
        conditionObserved:
          'Pressure below recommended level',
      },
    });

    console.log('Sample maintenance inserted');
  }

  console.log('Seed finished successfully.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });