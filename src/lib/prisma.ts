import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const globalForPrisma = global as unknown as {
  prisma?: PrismaClient;
  pgPool?: Pool;
};

// Configuración del pool de conexiones
const poolConfig = {
  connectionString: process.env.DATABASE_URL,
  max: 10, // Máximo de conexiones
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
};

// En Vercel, usar SSL
if (process.env.VERCEL || process.env.DATABASE_URL?.includes("vercel")) {
  Object.assign(poolConfig, {
    ssl: {
      rejectUnauthorized: false,
    },
  });
}

const pool =
  globalForPrisma.pgPool ??
  new Pool(poolConfig);

const adapter = new PrismaPg(pool);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
    adapter,
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
  globalForPrisma.pgPool = pool;
}
