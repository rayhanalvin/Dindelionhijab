#!/usr/bin/env node
/**
 * Membuat AUTH_SECRET acak lalu langsung mengirimkannya ke Vercel sebagai
 * Secret produksi. Nilai TIDAK dicetak ke layar dan tidak ditulis ke file repo.
 *
 * Dipakai sekali: node scripts/set-auth-secret.mjs [environment]
 */
import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";

const target = process.argv[2] ?? "production";
const secret = randomBytes(32).toString("base64");

const result = spawnSync(
  "npx",
  ["vercel", "env", "add", "AUTH_SECRET", target, "--force", "--sensitive"],
  { input: `${secret}\n`, encoding: "utf8", shell: true },
);

if (result.status === 0) {
  console.log(`AUTH_SECRET berhasil dibuat dan disimpan ke Vercel (${target}).`);
  console.log("Nilai tidak ditampilkan dan tidak disimpan di file.");
} else {
  console.error("Gagal menyimpan AUTH_SECRET:");
  console.error((result.stderr || result.stdout || "").trim().slice(0, 500));
  process.exit(1);
}
