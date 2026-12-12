import Link from "next/link";
import { Star } from "lucide-react";
import { StatusBadge } from "@/components/ui/badges";
import { RatingStars } from "@/components/ui/badges";
import { ReviewForm } from "@/components/account/review-form";
import { requireUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { formatDateShort } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function MyReviewsPage() {
  const user = await requireUser();

  const completed = await prisma.order.findMany({
    where: { userId: user.id, status: "COMPLETED" },
    include: { items: { include: { review: true } } },
    orderBy: { createdAt: "desc" },
  });

  const pendingItems = completed.flatMap((order) =>
    order.items
      .filter((item) => !item.review)
      .map((item) => ({ id: item.id, productName: item.productName, colorName: item.colorName, orderNumber: order.orderNumber })),
  );

  const myReviews = await prisma.review.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  const productNames = await prisma.product.findMany({
    where: { id: { in: myReviews.map((r) => r.productId) } },
    select: { id: true, name: true },
  });
  const nameMap = new Map(productNames.map((p) => [p.id, p.name]));

  return (
    <div className="space-y-4">
      <div className="card p-6">
        <h2 className="text-xl">My Reviews</h2>
        <p className="mt-1 text-sm text-cocoa-600">
          Kamu dapat mengulas item yang sudah berstatus Completed (pembelian
          terverifikasi). Satu item satu ulasan.
        </p>
      </div>

      <section>
        <h3 className="mb-3 text-lg">Menunggu Ulasan</h3>
        {pendingItems.length === 0 ? (
          <div className="card px-6 py-8 text-center text-sm text-cocoa-600">
            Belum ada item yang bisa diulas. Tombol ulasan tampil setelah pesanan Completed.
          </div>
        ) : (
          <ul className="space-y-3">
            {pendingItems.map((item) => (
              <li key={item.id} className="card flex items-center justify-between gap-4 p-5">
                <div>
                  <p className="font-medium text-cocoa-800">{item.productName}</p>
                  <p className="text-xs text-cocoa-500">{item.colorName} - {item.orderNumber}</p>
                </div>
                <ReviewForm orderItemId={item.id} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h3 className="mb-3 text-lg">Ulasanmu</h3>
        {myReviews.length === 0 ? (
          <div className="card px-6 py-8 text-center text-sm text-cocoa-600">
            Kamu belum menulis ulasan.
          </div>
        ) : (
          <ul className="space-y-3">
            {myReviews.map((review) => (
              <li key={review.id} className="card p-5">
                <div className="flex items-center justify-between gap-3">
                  <RatingStars value={review.rating} />
                  <StatusBadge
                    label={review.isApproved ? "Tampil" : "Menunggu persetujuan admin"}
                    tone={review.isApproved ? "success" : "warning"}
                  />
                </div>
                <p className="mt-2 text-sm text-cocoa-600">{review.body}</p>
                <p className="mt-2 text-xs text-cocoa-500">
                  {nameMap.get(review.productId) ?? "Produk"} - {formatDateShort(review.createdAt.toISOString())}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="text-xs text-cocoa-500">
        Lihat <Link href="/explore" className="link-underline">katalog</Link> untuk produk lain.
        <Star aria-hidden="true" size={12} className="ml-1 inline text-mauve" />
      </p>
    </div>
  );
}
