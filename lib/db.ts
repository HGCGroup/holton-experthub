import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForDb = globalThis as typeof globalThis & {
  prisma?: PrismaClient;
  prismaConstructor?: typeof PrismaClient;
};

export function getDatabase() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured");
  if (globalForDb.prisma && globalForDb.prismaConstructor !== PrismaClient) {
    void globalForDb.prisma.$disconnect().catch(() => {
      console.error("Could not disconnect the previous database client.");
    });
    globalForDb.prisma = undefined;
  }
  globalForDb.prismaConstructor = PrismaClient;
  globalForDb.prisma ??= new PrismaClient({
    adapter: new PrismaPg({
      connectionString: process.env.DATABASE_URL,
      max: 3,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 10_000,
    }),
  });
  return globalForDb.prisma;
}
