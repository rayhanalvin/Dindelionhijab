import { canTransition } from "../src/lib/order-status";
import { nextOrderStatuses } from "../src/lib/types";

/**
 * Uji logika transisi status: hanya transisi berurutan yang diizinkan, dan
 * PENDING_PAYMENT tidak boleh langsung ke COMPLETED (keluhan pada revisi).
 */
function main() {
  const cases: [string, string, boolean][] = [
    ["PENDING_PAYMENT", "COMPLETED", false],
    ["PENDING_PAYMENT", "PROCESSING", false],
    ["PENDING_PAYMENT", "PAID", true],
    ["PAID", "PROCESSING", true],
    ["PROCESSING", "PACKED", true],
    ["PACKED", "SHIPPED", true],
    ["SHIPPED", "DELIVERED", true],
    ["DELIVERED", "COMPLETED", true],
    ["COMPLETED", "PROCESSING", false],
  ];
  let failed = 0;
  for (const [from, to, expected] of cases) {
    const actual = canTransition(from as never, to as never);
    const ok = actual === expected;
    if (!ok) failed += 1;
    console.log(`${ok ? "OK " : "GAGAL"} ${from} -> ${to} diharapkan=${expected} hasil=${actual}`);
  }

  console.log("\nPilihan dropdown dari PENDING_PAYMENT:", nextOrderStatuses("PENDING_PAYMENT").join(", "));
  console.log("Pilihan dropdown dari PAID:", nextOrderStatuses("PAID").join(", "));
  console.log("Pilihan dropdown dari COMPLETED:", nextOrderStatuses("COMPLETED").join(", "));
  console.log("Pilihan dropdown dari CANCELLED:", nextOrderStatuses("CANCELLED").join(", ") || "(kosong)");

  if (failed > 0) {
    console.error(`\n${failed} kasus GAGAL`);
    process.exit(1);
  }
  console.log("\nSEMUA_TRANSISI_OK");
}

main();
