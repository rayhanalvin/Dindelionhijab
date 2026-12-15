#!/usr/bin/env node
/**
 * Skrip interaktif untuk menambahkan kredensial rahasia ke Vercel.
 *
 * Nilai kunci TIDAK pernah ditulis ke file repo, tidak dicatat ke log, dan
 * tidak dikirim ke AI. Skrip menyalurkan nilai yang Anda ketik langsung ke
 * `vercel env add`, lalu menghapus buffer sesegera mungkin.
 *
 * Jalankan: npm run setup:env
 */
import { spawnSync } from "node:child_process";
import { createInterface } from "node:readline";
import { stdin, stdout } from "node:process";

/** Daftar variabel. `secret: true` berarti ketikan disembunyikan di layar. */
const VARIABLES = [
  { name: "AUTH_SECRET", secret: true, hint: "Jalankan `npx auth secret` untuk membuatnya." },
  { name: "MIDTRANS_SERVER_KEY", secret: true, hint: "Server Key dari dashboard Midtrans (Sandbox/Production)." },
  { name: "MIDTRANS_IS_PRODUCTION", secret: false, hint: "Isi `true` untuk produksi nyata, `false` untuk sandbox." },
  { name: "JNE_AGGREGATOR_BASE_URL", secret: false, hint: "Contoh: https://api.shipper.id/v3" },
  { name: "JNE_AGGREGATOR_API_KEY", secret: true, hint: "API key dari dashboard agregator." },
  { name: "JNE_ORIGIN_CITY", secret: false, hint: "Kota asal gudang, contoh: Bandung" },
  { name: "JNE_ORIGIN_POSTAL_CODE", secret: false, hint: "Kode pos asal, contoh: 40111" },
  { name: "JNE_SENDER_NAME", secret: false, hint: "Opsional. Nama pengirim pada label." },
  { name: "JNE_SENDER_PHONE", secret: false, hint: "Opsional. Nomor pengirim pada label." },
  { name: "RESEND_API_KEY", secret: true, hint: "API key dari dashboard Resend (diawali re_)." },
  { name: "EMAIL_FROM", secret: false, hint: "Contoh: Dindelion Hijab <care@dindelionhijab.com>" },
  { name: "BLOB_READ_WRITE_TOKEN", secret: true, hint: "Opsional. Dari Vercel → Storage → Blob." },
];

const target = process.argv[2] ?? "production";

/**
 * Minta satu nilai tanpa menampilkannya di layar untuk data rahasia.
 * Fungsi ini menonaktifkan echo pada terminal agar nilai tidak terlihat.
 */
function askHidden(question) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: stdin, output: stdout, terminal: true });
    const original = rl._writeToOutput?.bind(rl);
    rl._writeToOutput = (text) => {
      if (text.includes("\n") || text.length === 0) {
        original?.(text);
      }
    };
    rl.question(question, (answer) => {
      rl._writeToOutput = original;
      rl.close();
      stdout.write("\n");
      resolve(answer);
    });
  });
}

/** Minta satu nilai secara normal (terlihat di layar). */
function askVisible(question) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: stdin, output: stdout, terminal: true });
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

async function main() {
  console.log(`\nMenambahkan kredensial ke Vercel (environment: ${target}).`);
  console.log("Tekan Enter untuk melewati variabel yang belum tersedia.");
  console.log("Nilai rahasia tidak akan terlihat saat diketik dan tidak disimpan di file.\n");

  const results = [];
  for (const variable of VARIABLES) {
    console.log(`- ${variable.name}  (${variable.hint})`);
    const raw = variable.secret
      ? await askHidden(`  Nilai ${variable.name}: `)
      : await askVisible(`  Nilai ${variable.name}: `);
    const value = raw.trim();
    if (!value) {
      console.log(`  Dilewati.\n`);
      results.push({ name: variable.name, status: "dilewati" });
      continue;
    }

    const args = ["vercel", "env", "add", variable.name, target, "--force"];
    args.push(variable.secret ? "--sensitive" : "--no-sensitive");

    const result = spawnSync("npx", args, {
      input: `${value}\n`,
      encoding: "utf8",
      shell: true,
    });

    const ok = result.status === 0;
    console.log(ok ? "  Tersimpan.\n" : `  Gagal: ${(result.stderr || result.stdout || "").trim().slice(0, 160)}\n`);
    results.push({ name: variable.name, status: ok ? "tersimpan" : "gagal" });
  }

  const saved = results.filter((r) => r.status === "tersimpan");
  const failed = results.filter((r) => r.status === "gagal");
  console.log(`Selesai. ${saved.length} variabel tersimpan, ${failed.length} gagal.`);
  if (failed.length > 0) {
    console.log(`Gagal: ${failed.map((r) => r.name).join(", ")}`);
  }
  console.log("\nJalankan Redeploy di Vercel agar nilai baru terbaca:");
  console.log("  npx vercel --prod\n");
}

void main();
