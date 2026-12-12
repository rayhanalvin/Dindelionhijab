import { PrismaClient } from "@prisma/client";
import { AsyncLocalStorage } from "async_hooks";

const RETRYABLE = ["P1001", "P1002", "P1017", "P2024", "P2028"];
const MAX_RETRY = 3;

function isRetryable(error: unknown): boolean {
  const code = (error as { code?: string })?.code;
  if (code && RETRYABLE.includes(code)) return true;
  const message = error instanceof Error ? error.message : "";
  return (
    message.includes("Can't reach database server") ||
    message.includes("ConnectionReset") ||
    message.includes("forcibly closed") ||
    message.includes("Timed out")
  );
}

/**
 * Penanda apakah kita sedang berada di dalam transaksi interaktif. Retry satuan
 * TIDAK boleh jalan di dalam transaksi: saat Neon putus, transaction ID lama
 * sudah ditutup sehingga percobaan ulang gagal dengan P2028. Transaksi utuh
 * di-retry dari luar oleh pembungkus $transaction di bawah.
 */
const inTransaction = new AsyncLocalStorage<boolean>();

async function withRetry<T>(run: () => Promise<T>): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= MAX_RETRY; attempt += 1) {
    try {
      return await run();
    } catch (error) {
      lastError = error;
      if (!isRetryable(error) || attempt === MAX_RETRY) throw error;
      await new Promise((resolve) => setTimeout(resolve, 300 * (attempt + 1)));
    }
  }
  throw lastError;
}

/**
 * Prisma client dengan retry otomatis untuk koneksi Neon yang terputus saat
 * cold start atau autosuspend. Retry satuan dilakukan lewat query extension,
 * sementara transaksi interaktif di-retry seluruhnya dari luar agar tidak
 * memakai transaction ID yang sudah ditutup (Bab 10, larangan menelan error).
 */
function buildClient() {
  const base = new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

  return base.$extends({
    query: {
      async $allOperations({ args, query }) {
        if (inTransaction.getStore()) return query(args);
        return withRetry(() => query(args));
      },
    },
  });
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrisma(): PrismaClient {
  const client = buildClient();

  // Bungkus $transaction agar retry dilakukan pada transaksi utuh, bukan pada
  // satu query di dalamnya.
  return new Proxy(client, {
    get(target, prop) {
      if (prop === "$transaction") {
        return (arg: unknown, options?: unknown) => {
          if (typeof arg === "function") {
            const run = arg as (tx: unknown) => Promise<unknown>;
            return withRetry(() =>
              inTransaction.run(true, () =>
                (target.$transaction as (fn: (tx: unknown) => Promise<unknown>, o?: unknown) => Promise<unknown>)(
                  (tx) => run(tx),
                  options,
                ),
              ),
            );
          }
          return (target.$transaction as (a: unknown, o?: unknown) => Promise<unknown>)(arg, options);
        };
      }
      return Reflect.get(target, prop);
    },
  }) as unknown as PrismaClient;
}

export const prisma = globalForPrisma.prisma ?? createPrisma();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
