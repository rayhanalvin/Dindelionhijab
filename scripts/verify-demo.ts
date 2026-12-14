import { PrismaClient } from "@prisma/client";

const p = new PrismaClient();

async function main() {
  const rows = {
    demoProducts: await p.product.count({ where: { isDemo: true } }),
    demoOrders: await p.order.count({ where: { isDemo: true } }),
    demoUsers: await p.user.count({ where: { isDemo: true } }),
    demoExpenses: await p.expense.count({ where: { isDemo: true } }),
    demoCapital: await p.capital.count({ where: { isDemo: true } }),
  };
  console.log(JSON.stringify(rows, null, 2));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await p.$disconnect();
  });
