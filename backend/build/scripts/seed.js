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
async function upsertUser(client, user) {
    const passwordHash = await bcrypt.hash(user.password, 10);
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
        $6::"UserRole",
        $7::"UserStatus",
        now(),
        now()
      )
      ON CONFLICT (username)
      DO UPDATE SET
        "fullName" = EXCLUDED."fullName",
        email = EXCLUDED.email,
        "passwordHash" = EXCLUDED."passwordHash",
        role = EXCLUDED.role,
        status = EXCLUDED.status,
        "updatedAt" = now()
      RETURNING id
    `, [
        (0, crypto_1.randomUUID)(),
        user.fullName,
        user.email,
        user.username,
        passwordHash,
        user.role,
        user.status,
    ]);
    return result.rows[0].id;
}
async function upsertPort(client, payload) {
    await client.query(`
      INSERT INTO "Port" (
        id,
        "portCode",
        name,
        country,
        status,
        "createdAt",
        "updatedAt"
      )
      VALUES ($1, $2, $3, $4, $5::"PortStatus", now(), now())
      ON CONFLICT ("portCode")
      DO UPDATE SET
        name = EXCLUDED.name,
        country = EXCLUDED.country,
        status = EXCLUDED.status,
        "updatedAt" = now()
    `, [(0, crypto_1.randomUUID)(), payload.portCode, payload.name, payload.country, payload.status]);
}
async function upsertShip(client, payload) {
    await client.query(`
      INSERT INTO "Ship" (
        id,
        "shipCode",
        name,
        "imoNumber",
        type,
        "capacityTons",
        status,
        "currentPort",
        "ownerId",
        "createdAt",
        "updatedAt"
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7::"ShipStatus", $8, $9, now(), now())
      ON CONFLICT ("shipCode")
      DO UPDATE SET
        name = EXCLUDED.name,
        "imoNumber" = EXCLUDED."imoNumber",
        type = EXCLUDED.type,
        "capacityTons" = EXCLUDED."capacityTons",
        status = EXCLUDED.status,
        "currentPort" = EXCLUDED."currentPort",
        "ownerId" = EXCLUDED."ownerId",
        "updatedAt" = now()
    `, [
        (0, crypto_1.randomUUID)(),
        payload.shipCode,
        payload.name,
        payload.imoNumber,
        payload.type,
        payload.capacityTons,
        payload.status,
        payload.currentPort,
        payload.ownerId,
    ]);
}
async function main() {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
        throw new Error('DATABASE_URL is not configured');
    }
    const client = new pg_1.Client({ connectionString: databaseUrl });
    await client.connect();
    try {
        const adminId = await upsertUser(client, {
            fullName: 'System Admin',
            email: 'admin@smartmaritime.com',
            username: 'admin',
            password: 'admin123',
            role: 'ADMIN',
            status: 'ACTIVE',
        });
        const ownerId = await upsertUser(client, {
            fullName: 'Oceanic Owner',
            email: 'owner@smartmaritime.com',
            username: 'owner1',
            password: 'owner123',
            role: 'SHIP_OWNER',
            status: 'ACTIVE',
        });
        await upsertUser(client, {
            fullName: 'Harbor Broker',
            email: 'broker@smartmaritime.com',
            username: 'broker1',
            password: 'broker123',
            role: 'BROKER',
            status: 'ACTIVE',
        });
        await upsertUser(client, {
            fullName: 'Cargo Client',
            email: 'client@smartmaritime.com',
            username: 'client1',
            password: 'client123',
            role: 'CLIENT',
            status: 'ACTIVE',
        });
        await upsertPort(client, {
            portCode: 'P-MUM',
            name: 'Mumbai Port',
            country: 'India',
            status: 'ACTIVE',
        });
        await upsertPort(client, {
            portCode: 'P-SIN',
            name: 'Singapore Port',
            country: 'Singapore',
            status: 'ACTIVE',
        });
        await upsertPort(client, {
            portCode: 'P-RTM',
            name: 'Rotterdam Port',
            country: 'Netherlands',
            status: 'ACTIVE',
        });
        await upsertShip(client, {
            shipCode: 'S-OCEAN-001',
            name: 'Ocean Queen',
            imoNumber: 'IMO-100001',
            type: 'Container',
            capacityTons: 12000,
            status: 'AVAILABLE',
            currentPort: 'Mumbai Port',
            ownerId,
        });
        await upsertShip(client, {
            shipCode: 'S-SEA-002',
            name: 'Sea Giant',
            imoNumber: 'IMO-100002',
            type: 'Cargo',
            capacityTons: 8000,
            status: 'MAINTENANCE',
            currentPort: 'Singapore Port',
            ownerId,
        });
        console.log(`Seed complete. Admin user id: ${adminId}`);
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