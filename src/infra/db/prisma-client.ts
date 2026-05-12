import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client";

export const pgAdapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
  max: 2,
  connectionTimeoutMillis: 3000,
  idleTimeoutMillis: 30_000,
});

const prismaCLient = new PrismaClient({
  adapter: pgAdapter,
});

export default prismaCLient;

export const disconnectPrisma = async () => {
  await prismaCLient.$disconnect();
};
