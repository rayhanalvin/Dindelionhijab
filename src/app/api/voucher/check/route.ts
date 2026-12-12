import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { requireUser } from "@/lib/current-user";
import { validateVoucher } from "@/lib/business";
import { toVoucherView } from "@/lib/data";

/** Validasi voucher di server. Dipakai Shopping Bag dan Checkout (Bab 6 bagian O). */
export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = (await request.json()) as { code?: string; subtotal?: number };
    if (!body.code) {
      return NextResponse.json({ ok: false, message: "Masukkan kode voucher." }, { status: 400 });
    }
    const result = await validateVoucher(body.code, user.id, body.subtotal ?? 0);
    if (!result.ok) {
      return NextResponse.json({ ok: false, message: result.reason }, { status: 400 });
    }
    return NextResponse.json({ ok: true, voucher: toVoucherView(result.voucher) });
  } catch (error) {
    return errorResponse(error);
  }
}
