import 'dotenv/config';
import { randomUUID } from 'crypto';
import { Client } from 'pg';
import * as bcrypt from 'bcryptjs';

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not configured');
  }

  const client = new Client({ connectionString: databaseUrl });
  await client.connect();

  try {
    await client.query('BEGIN');

    // Clear operational data first (FK-safe order).
    await client.query('DELETE FROM "Brokerage"');
    await client.query('DELETE FROM "Contract"');
    await client.query('DELETE FROM "Voyage"');
    await client.query('DELETE FROM "Cargo"');
    await client.query('DELETE FROM "Ship"');
    await client.query('DELETE FROM "Port"');
    await client.query('DELETE FROM "AuditLog"');

    // Keep only admin user.
    await client.query('DELETE FROM "User" WHERE username <> $1', ['admin']);

    const passwordHash = await bcrypt.hash('admin123', 10);

    const result = await client.query(
      `
        INSERT INTO "User" (
          id,
          "fullName",
          email,
          username,
          "passwordHash",
          role,
          status,
          "createdAt",
          "updatedAt"
        )
        VALUES (
          $1,
          $2,
          $3,
          $4,
          $5,
          'ADMIN'::"UserRole",
          'ACTIVE'::"UserStatus",
          now(),
          now()
        )
        ON CONFLICT (username)
        DO UPDATE SET
          "fullName" = EXCLUDED."fullName",
          email = EXCLUDED.email,
          "passwordHash" = EXCLUDED."passwordHash",
          role = 'ADMIN'::"UserRole",
          status = 'ACTIVE'::"UserStatus",
          "updatedAt" = now()
        RETURNING id
      `,
      [
        randomUUID(),
        'System Admin',
        'admin@smartmaritime.com',
        'admin',
        passwordHash,
      ],
    );

    await client.query('COMMIT');
    console.log(`Seed complete. Admin user id: ${result.rows[0].id}`);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
