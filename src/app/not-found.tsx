import Link from "next/link";
import { ToastRegion } from "@/components/ui/toast";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-xs font-medium tracking-[0.2em] text-mauve uppercase">
        Halaman tidak ditemukan
      </p>
      <h1>Kami tidak menemukan halaman itu</h1>
      <p className="measure text-sm text-cocoa-600">
        Periksa alamatnya, atau kembali ke Home untuk menjelajahi koleksi kami.
      </p>
      <div className="flex gap-3">
        <Link href="/" className="btn btn-primary">
          Ke Home
        </Link>
        <Link href="/explore" className="btn btn-secondary">
          Buka Explore
        </Link>
      </div>
      <ToastRegion />
    </div>
  );
}
