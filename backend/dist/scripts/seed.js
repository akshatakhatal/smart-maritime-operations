"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const crypto_1 = require("crypto");
const pg_1 = require("pg");
const bcrypt = __importStar(require("bcryptjs"));
async function main() {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
        throw new Error('DATABASE_URL is not configured');
    }
    const client = new pg_1.Client({ connectionString: databaseUrl });
    await client.connect();
    try {
        await client.query('BEGIN');
        await client.query('DELETE FROM "Brokerage"');
        await client.query('DELETE FROM "Contract"');
        await client.query('DELETE FROM "Voyage"');
        await client.query('DELETE FROM "Cargo"');
        await client.query('DELETE FROM "Ship"');
        await client.query('DELETE FROM "Port"');
        await client.query('DELETE FROM "AuditLog"');
        await client.query('DELETE FROM "User" WHERE username <> $1', ['admin']);
        const passwordHash = await bcrypt.hash('admin123', 10);
        const result = await client.query(`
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
      `, [
            (0, crypto_1.randomUUID)(),
            'System Admin',
            'admin@smartmaritime.com',
            'admin',
            passwordHash,
        ]);
        await client.query('COMMIT');
        console.log(`Seed complete. Admin user id: ${result.rows[0].id}`);
    }
    catch (error) {
        await client.query('ROLLBACK');
        throw error;
    }
    finally {
        await client.end();
    }
}
main().catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
});
//# sourceMappingURL=seed.js.map