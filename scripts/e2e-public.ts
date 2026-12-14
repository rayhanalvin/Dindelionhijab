/**
 * Pastikan produk/koleksi contoh (isDemo, status DRAFT) TIDAK tampil di storefront publik.
 */
export {};

const BASE = process.env.E2E_BASE ?? "http://localhost:4321";

async function main() {
  const explore = await fetch(`${BASE}/explore`);
  const html = await explore.text();
  const leaked = html.includes("Pashmina Soft Rose") || html.includes("(contoh)");
  console.log(`${explore.status === 200 ? "PASS" : "FAIL"}  /explore public (${explore.status})`);
  console.log(`${!leaked ? "PASS" : "FAIL"}  demo product hidden from storefront`);
  if (leaked) process.exitCode = 1;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
