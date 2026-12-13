import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  const databaseUrl = new URL(process.env.DATABASE_URL ?? "");
  const strictTls = databaseUrl.searchParams.get("sslaccept") === "strict";
  const adapter = new PrismaMariaDb({
    host: databaseUrl.hostname,
    port: Number(databaseUrl.port || 3306),
    user: decodeURIComponent(databaseUrl.username),
    password: decodeURIComponent(databaseUrl.password),
    database: databaseUrl.pathname.slice(1),
    connectionLimit: process.env.NODE_ENV === "production" ? 2 : 10,
    ssl: strictTls ? { rejectUnauthorized: true } : undefined,
    allowPublicKeyRetrieval: !strictTls,
  });

  return new PrismaClient({ adapter });
}

export const db = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
