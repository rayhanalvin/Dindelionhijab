import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

/**
 * Seed admin pertama dari ADMIN_EMAIL. Admin memakai username khas toko.
 * Tidak ada data uji lain di seed produksi (Bab 10, Task 2.1).
 */
async function main() {
  const email = process.env.ADMIN_EMAIL ?? "admin@dindelion.test";
  const username = process.env.ADMIN_USERNAME ?? "dindelion";
  const password = process.env.ADMIN_PASSWORD ?? "dinda10";

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.user.upsert({
    where: { email },
    update: {
      username,
      passwordHash,
      role: "ADMIN",
      emailVerified: new Date(),
      usernameLocked: true,
    },
    create: {
      email,
      username,
      name: "Admin Dindelion",
      passwordHash,
      role: "ADMIN",
      emailVerified: new Date(),
      usernameLocked: true,
    },
  });

  console.log(`Admin siap: ${admin.username} (${admin.email})`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
