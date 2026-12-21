import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

try {
  await prisma.user.upsert({
    where: { email: "alice@test.com" },
    update: { name: "Alice" },
    create: { name: "Alice", email: "alice@test.com" },
  });
  await prisma.user.upsert({
    where: { email: "bob@test.com" },
    update: { name: "Bob" },
    create: { name: "Bob", email: "bob@test.com" },
  });
  console.log("Seeded alice@test.com and bob@test.com.");
} finally {
  await prisma.$disconnect();
}
