import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";
import { productSchema, variantSchema } from "@/lib/validation";

const SKU_PATTERN = /^DH-[A-Z0-9]+-[A-Z0-9]+-[A-Z0-9]+$/;

interface VariantInput {
  id?: string;
  colorName: string;
  colorHex: string;
  sku: string;
  price: number;
  promoPrice?: number | null;
  stokSiap?: number;
  minimum?: number;
  imageUrl?: string;
}

function variantSkuError(sku: string): string | null {
  if (!SKU_PATTERN.test(sku)) {
    return `SKU ${sku} harus berformat DH-[KODE PRODUK]-[KODE WARNA]-[UKURAN].`;
  }
  return null;
}

/**
 * Buat produk beserta varian dan fotonya. SKU wajib unik, harga jual > 0,
 * promo < harga normal, dan Produk Published wajib punya minimal satu warna
 * dan satu foto (Bab 6 bagian V, Bab 10).
 */
export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = (await request.json()) as Record<string, unknown>;
    const data = productSchema.parse(body);

    const existingCode = await prisma.product.findUnique({ where: { code: data.code } });
    if (existingCode) {
      return NextResponse.json(
        { ok: false, message: "Periksa kembali isian kamu.", fieldErrors: { code: "Kode produk sudah dipakai." } },
        { status: 400 },
      );
    }
    const slugTaken = await prisma.product.findUnique({ where: { slug: data.slug } });
    if (slugTaken) {
      return NextResponse.json(
        { ok: false, message: "Periksa kembali isian kamu.", fieldErrors: { slug: "Slug sudah dipakai." } },
        { status: 400 },
      );
    }

    const variantInput = (Array.isArray(body.variants) ? body.variants : []) as VariantInput[];
    const parsedVariants = variantInput.map((v) => variantSchema.parse({ ...v, productId: "pending" }));
    for (const v of parsedVariants) {
      const err = variantSkuError(v.sku);
      if (err) return NextResponse.json({ ok: false, message: err }, { status: 400 });
      const dup = await prisma.variant.findUnique({ where: { sku: v.sku } });
      if (dup) return NextResponse.json({ ok: false, message: `SKU ${v.sku} sudah digunakan.` }, { status: 400 });
    }

    const hasPhoto = variantInput.some((v) => v.imageUrl && v.imageUrl.trim() !== "");
    if (data.status === "PUBLISHED" && (parsedVariants.length === 0 || !hasPhoto)) {
      return NextResponse.json(
        { ok: false, message: "Produk Published wajib punya minimal satu warna dan satu foto." },
        { status: 400 },
      );
    }

    const product = await prisma.product.create({
      data: {
        code: data.code,
        name: data.name,
        slug: data.slug,
        description: data.description,
        material: data.material,
        size: data.size,
        texture: data.texture,
        draping: data.draping,
        finishing: data.finishing,
        careInstructions: data.careInstructions,
        packaging: data.packaging,
        weightGram: data.weightGram,
        basePrice: data.basePrice,
        promoPrice: data.promoPrice ?? null,
        isFeatured: data.isFeatured,
        status: data.status,
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
        categoryId: data.categoryId ?? null,
        collectionId: data.collectionId ?? null,
        variants: {
          create: parsedVariants.map((v) => ({
            colorName: v.colorName,
            colorHex: v.colorHex,
            sku: v.sku,
            price: v.price,
            promoPrice: v.promoPrice ?? null,
            stokSiap: v.stokSiap,
            minimum: v.minimum,
          })),
        },
      },
      include: { variants: true },
    });

    // Media butuh productId dan variantId nyata, jadi tautkan setelah produk dibuat.
    for (const variant of product.variants) {
      const url = variantInput.find((v) => v.sku.trim().toUpperCase() === variant.sku)?.imageUrl;
      if (url && url.trim() !== "") {
        await prisma.media.create({
          data: {
            productId: product.id,
            variantId: variant.id,
            url,
            type: "image",
            altText: `Foto produk ${product.name} warna ${variant.colorName}`,
            sortOrder: 0,
          },
        });
      }
    }

    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "PRODUCT_CREATE", entity: "Product", entityId: product.id, after: { name: product.name, status: product.status } },
    });

    return ok({ productId: product.id });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Edit produk penuh: data, varian (tambah/ubah/hapus), dan foto. */
export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = (await request.json()) as Record<string, unknown> & { productId?: string };
    const { productId } = body;
    if (!productId) {
      return NextResponse.json({ ok: false, message: "productId wajib ada." }, { status: 400 });
    }
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { variants: true, media: true },
    });
    if (!product) return NextResponse.json({ ok: false, message: "Produk tidak ditemukan." }, { status: 404 });

    // Hanya ubah status (aksi cepat dari tabel).
    if (body.statusOnly) {
      const status = body.status as string;
      const allowed = ["DRAFT", "PUBLISHED", "COMING_SOON", "ARCHIVED"];
      if (!allowed.includes(status)) {
        return NextResponse.json({ ok: false, message: "Status tidak dikenal." }, { status: 400 });
      }
      if (status === "PUBLISHED" && (product.variants.length === 0 || product.media.length === 0)) {
        return NextResponse.json({ ok: false, message: "Produk Published wajib punya minimal satu warna dan satu foto." }, { status: 400 });
      }
      await prisma.product.update({ where: { id: productId }, data: { status: status as "DRAFT" | "PUBLISHED" | "COMING_SOON" | "ARCHIVED" } });
      await prisma.auditLog.create({
        data: { actorId: admin.id, action: "PRODUCT_STATUS_UPDATE", entity: "Product", entityId: productId, before: { status: product.status }, after: { status } },
      });
      return ok({});
    }

    const data = productSchema.parse(body);
    const variantInput = (Array.isArray(body.variants) ? body.variants : []) as VariantInput[];
    const parsedVariants = variantInput.map((v) => variantSchema.parse({ ...v, productId }));
    for (const v of parsedVariants) {
      const err = variantSkuError(v.sku);
      if (err) return NextResponse.json({ ok: false, message: err }, { status: 400 });
      const dup = await prisma.variant.findUnique({ where: { sku: v.sku } });
      if (dup && dup.productId !== productId) {
        return NextResponse.json({ ok: false, message: `SKU ${v.sku} sudah digunakan.` }, { status: 400 });
      }
    }
    const hasPhoto = variantInput.some((v) => v.imageUrl && v.imageUrl.trim() !== "");
    if (data.status === "PUBLISHED" && (parsedVariants.length === 0 || !hasPhoto)) {
      return NextResponse.json({ ok: false, message: "Produk Published wajib punya minimal satu warna dan satu foto." }, { status: 400 });
    }

    const keepVariantIds = parsedVariants.map((v) => v.id).filter(Boolean) as string[];

    await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id: productId },
        data: {
          code: data.code,
          name: data.name,
          slug: data.slug,
          description: data.description,
          material: data.material,
          size: data.size,
          texture: data.texture,
          draping: data.draping,
          finishing: data.finishing,
          careInstructions: data.careInstructions,
          packaging: data.packaging,
          weightGram: data.weightGram,
          basePrice: data.basePrice,
          promoPrice: data.promoPrice ?? null,
          isFeatured: data.isFeatured,
          status: data.status,
          seoTitle: data.seoTitle,
          seoDescription: data.seoDescription,
          categoryId: data.categoryId ?? null,
          collectionId: data.collectionId ?? null,
        },
      });

      for (const v of parsedVariants) {
        const payload = {
          colorName: v.colorName,
          colorHex: v.colorHex,
          sku: v.sku,
          price: v.price,
          promoPrice: v.promoPrice ?? null,
          stokSiap: v.stokSiap,
          minimum: v.minimum,
        };
        if (v.id && product.variants.some((pv) => pv.id === v.id)) {
          await tx.variant.update({ where: { id: v.id }, data: payload });
          const imageUrl = variantInput.find((vi) => vi.id === v.id)?.imageUrl;
          if (imageUrl !== undefined) {
            const existing = await tx.media.findFirst({ where: { variantId: v.id } });
            if (existing) {
              await tx.media.update({ where: { id: existing.id }, data: { url: imageUrl, altText: `Foto produk ${data.name} warna ${v.colorName}` } });
            } else if (imageUrl.trim() !== "") {
              await tx.media.create({
                data: { productId, variantId: v.id, url: imageUrl, type: "image", altText: `Foto produk ${data.name} warna ${v.colorName}`, sortOrder: 0 },
              });
            }
          }
        } else {
          const created = await tx.variant.create({ data: { ...payload, productId } });
          const imageUrl = variantInput.find((vi) => vi.sku === v.sku)?.imageUrl;
          if (imageUrl && imageUrl.trim() !== "") {
            await tx.media.create({
              data: { productId, variantId: created.id, url: imageUrl, type: "image", altText: `Foto produk ${data.name} warna ${v.colorName}`, sortOrder: 0 },
            });
          }
        }
      }

      // Hapus varian yang tidak lagi ada di form (hanya yang belum dipakai pesanan).
      const removed = product.variants.filter((pv) => !keepVariantIds.includes(pv.id));
      for (const rv of removed) {
        const used = await tx.orderItem.count({ where: { variantId: rv.id } });
        if (used === 0) {
          await tx.media.deleteMany({ where: { variantId: rv.id } });
          await tx.variant.delete({ where: { id: rv.id } });
        }
      }
    });

    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "PRODUCT_UPDATE", entity: "Product", entityId: productId, after: { name: data.name, status: data.status } },
    });

    return ok({ productId });
  } catch (error) {
    return errorResponse(error);
  }
}

/**
 * Hapus produk. Bila produk sudah punya riwayat pesanan, produk diarsipkan
 * (soft delete) agar data historis aman (Bab 6 bagian U).
 */
export async function DELETE(request: Request) {
  try {
    const admin = await requireAdmin();
    const { productId } = (await request.json()) as { productId?: string };
    if (!productId) {
      return NextResponse.json({ ok: false, message: "productId wajib ada." }, { status: 400 });
    }
    const product = await prisma.product.findUnique({ where: { id: productId }, include: { variants: true } });
    if (!product) return NextResponse.json({ ok: false, message: "Produk tidak ditemukan." }, { status: 404 });

    const orderCount = await prisma.orderItem.count({
      where: { variant: { productId } },
    });

    if (orderCount > 0) {
      await prisma.product.update({ where: { id: productId }, data: { status: "ARCHIVED" } });
      await prisma.auditLog.create({
        data: { actorId: admin.id, action: "PRODUCT_ARCHIVE", entity: "Product", entityId: productId },
      });
      return ok({ archived: true });
    }

    await prisma.media.deleteMany({ where: { productId } });
    await prisma.variant.deleteMany({ where: { productId } });
    await prisma.product.delete({ where: { id: productId } });
    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "PRODUCT_DELETE", entity: "Product", entityId: productId, before: { name: product.name } },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}

/** Tambah stok masuk dari batch yang lolos QC (Bab 6 bagian W). */
export async function PUT(request: Request) {
  try {
    const admin = await requireAdmin();
    const { variantId, qty } = (await request.json()) as { variantId?: string; qty?: number };
    if (!variantId || !qty || qty < 1) {
      return NextResponse.json({ ok: false, message: "variantId dan qty wajib ada." }, { status: 400 });
    }
    await prisma.$transaction(async (tx) => {
      await tx.variant.update({ where: { id: variantId }, data: { stokSiap: { increment: qty } } });
      await tx.stockMovement.create({
        data: { variantId, type: "MASUK", qty, refType: "MANUAL", refId: `ADMIN-${Date.now()}`, note: "Stok masuk manual admin" },
      });
    });
    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "STOCK_ADD", entity: "Variant", entityId: variantId, after: { qty } },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
