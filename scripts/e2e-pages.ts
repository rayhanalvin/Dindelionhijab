/**
 * Cek render halaman admin (dengan data contoh) — harus balas 200.
 */
export {};

const BASE = process.env.E2E_BASE ?? "http://localhost:4321";
const ADMIN_IDENTIFIER = process.env.E2E_ADMIN_USERNAME ?? "";
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? "";
if (!ADMIN_IDENTIFIER || !ADMIN_PASSWORD) {
  console.error("Set E2E_ADMIN_USERNAME dan E2E_ADMIN_PASSWORD sebelum menjalankan uji ini.");
  process.exit(1);
}
let cookies: string[] = [];

function capture(res: Response) {
  const set = res.headers.getSetCookie?.() ?? [];
  for (const c of set) {
    const pair = c.split(";")[0];
    const [name] = pair.split("=");
    cookies = cookies.filter((x) => !x.startsWith(`${name}=`));
    cookies.push(pair);
  }
}
const cookieHeader = () => cookies.join("; ");
async function get(path: string, manual = true) {
  const res = await fetch(`${BASE}${path}`, { headers: { cookie: cookieHeader() }, redirect: manual ? "manual" : "follow" });
  capture(res);
  return res;
}

async function main() {
  const csrfRes = await get("/api/auth/csrf");
  const csrf = (await csrfRes.json()) as { csrfToken: string };
  const body = new URLSearchParams({
    identifier: ADMIN_IDENTIFIER,
    password: ADMIN_PASSWORD,
    csrfToken: csrf.csrfToken,
    callbackUrl: `${BASE}/admin`,
    json: "true",
  });
  const res = await fetch(`${BASE}/api/auth/callback/credentials`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", cookie: cookieHeader() },
    body,
    redirect: "manual",
  });
  capture(res);

  const pages = [
    "/admin",
    "/admin/finance/kelola",
    "/admin/finance/laporan",
    "/admin/orders",
    "/admin/customers",
    "/admin/products",
    "/admin/marketing",
    "/admin/settings",
    "/admin/content",
  ];
  for (const p of pages) {
    const r = await get(p, false);
    console.log(`${r.status === 200 ? "PASS" : "FAIL"}  ${p} (${r.status})`);
    if (r.status !== 200) process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
