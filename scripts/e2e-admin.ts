/**
 * Uji end-to-end alur admin: login, CRUD keuangan, CRUD produk, avatar.
 * Jalankan: npx tsx scripts/e2e-admin.ts
 * Server harus berjalan di BASE (default http://localhost:4321).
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

function captureCookies(res: Response) {
  const set = res.headers.getSetCookie?.() ?? [];
  for (const c of set) {
    const pair = c.split(";")[0];
    const [name] = pair.split("=");
    cookies = cookies.filter((x) => !x.startsWith(`${name}=`));
    cookies.push(pair);
  }
}

function cookieHeader() {
  return cookies.join("; ");
}

async function get(path: string) {
  const res = await fetch(`${BASE}${path}`, { headers: { cookie: cookieHeader() }, redirect: "manual" });
  captureCookies(res);
  return res;
}

async function postJson(path: string, body: unknown) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie: cookieHeader() },
    body: JSON.stringify(body),
    redirect: "manual",
  });
  captureCookies(res);
  return res;
}

async function patchJson(path: string, body: unknown) {
  const res = await fetch(`${BASE}${path}`, {
    method: "PATCH",
    headers: { "content-type": "application/json", cookie: cookieHeader() },
    body: JSON.stringify(body),
    redirect: "manual",
  });
  captureCookies(res);
  return res;
}

async function delJson(path: string, body: unknown) {
  const res = await fetch(`${BASE}${path}`, {
    method: "DELETE",
    headers: { "content-type": "application/json", cookie: cookieHeader() },
    body: JSON.stringify(body),
    redirect: "manual",
  });
  captureCookies(res);
  return res;
}

function ok(label: string, pass: boolean, extra = "") {
  console.log(`${pass ? "PASS" : "FAIL"}  ${label}${extra ? ` — ${extra}` : ""}`);
  if (!pass) process.exitCode = 1;
}

async function login() {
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
  captureCookies(res);
  const sess = await get("/api/auth/session");
  const data = (await sess.json()) as { user?: { username?: string; role?: string } };
  ok("login as admin", data?.user?.username === "dindelion", `role=${data?.user?.role}`);
}

async function testFinance() {
  // Create modal entry with rupiah formatting (as the UI sends).
  const create = await postJson("/api/admin/finance", {
    kind: "modal",
    date: new Date().toISOString().slice(0, 10),
    category: "Modal Uji",
    amount: 1500000,
    note: "e2e modal",
  });
  const created = (await create.json()) as { ok: boolean; id?: string; message?: string };
  ok("finance create modal", created.ok === true, created.message ?? created.id ?? "");

  if (created.id) {
    const edit = await patchJson("/api/admin/finance", {
      id: created.id,
      kind: "modal",
      date: new Date().toISOString().slice(0, 10),
      category: "Modal Uji Edit",
      amount: 2000000,
      note: "e2e edited",
    });
    const edited = (await edit.json()) as { ok: boolean; message?: string };
    ok("finance edit modal (PATCH)", edited.ok === true, edited.message ?? "");

    const del = await delJson("/api/admin/finance", { kind: "modal", id: created.id });
    const deleted = (await del.json()) as { ok: boolean; message?: string };
    ok("finance delete modal", deleted.ok === true, deleted.message ?? "");
  }

  // Expense create + delete
  const exp = await postJson("/api/admin/finance", {
    kind: "pengeluaran",
    date: new Date().toISOString().slice(0, 10),
    category: "Operasional Uji",
    amount: 123000,
    note: "e2e expense",
  });
  const expData = (await exp.json()) as { ok: boolean; id?: string; message?: string };
  ok("finance create pengeluaran", expData.ok === true, expData.message ?? expData.id ?? "");
  if (expData.id) {
    const del = await delJson("/api/admin/finance", { kind: "pengeluaran", id: expData.id });
    const d = (await del.json()) as { ok: boolean };
    ok("finance delete pengeluaran", d.ok === true);
  }

  // Pemasukan must be rejected for manual edit.
  const rej = await patchJson("/api/admin/finance", {
    id: "ord-does-not-exist",
    kind: "pemasukan",
    date: new Date().toISOString().slice(0, 10),
    category: "Penjualan",
    amount: 10000,
  });
  const rejData = (await rej.json()) as { ok: boolean };
  ok("finance reject manual pemasukan edit", rejData.ok === false);
}

async function testProduct() {
  const stamp = Date.now().toString().slice(-6);
  const res = await postJson("/api/admin/products", {
    code: `E2E${stamp}`,
    name: "Produk Uji E2E",
    slug: `produk-uji-e2e-${stamp}`,
    description: "Produk untuk uji otomatis jalur admin.",
    material: "Viscose Modal",
    size: "175 x 75 cm",
    texture: "Halus",
    draping: "Lembut",
    finishing: "Rapi",
    careInstructions: "Cuci dingin.",
    packaging: "Box",
    weightGram: 180,
    basePrice: 100000,
    status: "DRAFT",
    variants: [
      { colorName: "Uji Rose", colorHex: "#EBCBD7", sku: `DH-E2E${stamp}-ROS-STD`, price: 100000, stokSiap: 5, minimum: 2 },
    ],
  });
  const data = (await res.json()) as { ok: boolean; productId?: string; message?: string; fieldErrors?: Record<string, string> };
  ok("product create", data.ok === true, data.message ?? JSON.stringify(data.fieldErrors) ?? data.productId ?? "");
  if (data.ok && data.productId) {
    const del = await delJson("/api/admin/products", { productId: data.productId });
    const d = (await del.json()) as { ok: boolean; message?: string };
    ok("product delete", d.ok === true, d.message ?? "");
  }
}

async function testAvatar() {
  // 1x1 transparent PNG data URL
  const png =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
  const up = await postJson("/api/account/avatar", { dataUrl: png });
  const data = (await up.json()) as { ok: boolean; url?: string; message?: string };
  ok("avatar upload (data URL)", data.ok === true, data.message ?? "");

  // Endpoint penyaji foto harus mengembalikan byte gambar (bukan 404),
  // membuktikan foto tersimpan di database dan tersedia setelah redeploy.
  const sess = await get("/api/auth/session");
  const s = (await sess.json()) as { user?: { id?: string } };
  const userId = s.user?.id;
  ok("session has user id", typeof userId === "string" && userId.length > 0);
  if (userId) {
    const served = await get(`/api/avatar/${userId}`);
    const ct = served.headers.get("content-type") ?? "";
    ok("avatar served from DB", served.status === 200 && ct.startsWith("image/"), `status=${served.status} type=${ct}`);
  }

  const del = await delJson("/api/account/avatar", {});
  const d = (await del.json()) as { ok: boolean };
  ok("avatar delete", d.ok === true);

  if (userId) {
    const after = await get(`/api/avatar/${userId}`);
    ok("avatar 404 after delete", after.status === 404, `status=${after.status}`);
  }
}

async function main() {
  await login();
  await testFinance();
  await testProduct();
  await testAvatar();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
