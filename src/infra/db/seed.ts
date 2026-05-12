import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcrypt";
import { PrismaClient } from "../../generated/prisma/client";

const connectionString =
  process.env.NODE_ENV === "production"
    ? process.env.DATABASE_URL
    : "postgresql://postgres:postgres@localhost:5432/effective-app?schema=public";
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Starting seed...");

  const hashedPassword = await bcrypt.hash("Test123!@#", 10);

  const testUser = await prisma.user.upsert({
    where: { email: "test@example.com" },
    update: {},
    create: {
      email: "test@example.com",
      password: hashedPassword,
      fullName: "Test User",
      birthdate: new Date("1990-01-01"),
      role: "USER",
      status: "ACTIVE",
    },
  });

  console.log("Created test user:", testUser.email);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      password: hashedPassword,
      fullName: "Admin User",
      birthdate: new Date("1985-01-01"),
      role: "ADMIN",
      status: "ACTIVE",
    },
  });

  console.log("Created admin user:", adminUser.email);

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("Error during seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
