import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";
import { z } from "zod";

const categorySchema = z.object({
  name: z.string().trim().min(2, "Nama kategori wajib diisi."),
  slug: z.string().trim().toLowerCase().min(2, "Slug wajib diisi."),
});

const collectionSchema = z.object({
  name: z.string().trim().min(2, "Nama koleksi wajib diisi."),
  slug: z.string().trim().toLowerCase().min(2, "Slug wajib diisi."),
  description: z.string().trim().default(""),
  heroImage: z.string().trim().default(""),
  launchDate: z.coerce.date().nullable().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "COMING_SOON", "ARCHIVED"]).default("DRAFT"),
});

/** Tambah kategori atau koleksi (Bab 6 bagian H dan V). */
export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = (await request.json()) as { kind?: string } & Record<string, unknown>;
    if (body.kind === "category") {
      const data = categorySchema.parse(body);
      const dupe = await prisma.category.findUnique({ where: { slug: data.slug } });
      if (dupe) {
        return NextResponse.json({ ok: false, message: "Slug kategori sudah dipakai." }, { status: 400 });
      }
      const category = await prisma.category.create({ data });
      await prisma.auditLog.create({
        data: { actorId: admin.id, action: "CATEGORY_CREATE", entity: "Category", entityId: category.id, after: { name: category.name } },
      });
      return ok({ id: category.id });
    }
    if (body.kind === "collection") {
      const data = collectionSchema.parse(body);
      const dupe = await prisma.collection.findUnique({ where: { slug: data.slug } });
      if (dupe) {
        return NextResponse.json({ ok: false, message: "Slug koleksi sudah dipakai." }, { status: 400 });
      }
      const collection = await prisma.collection.create({
        data: {
          name: data.name,
          slug: data.slug,
          description: data.description,
          heroImage: data.heroImage,
          launchDate: data.launchDate ?? null,
          status: data.status,
        },
      });
      await prisma.auditLog.create({
        data: { actorId: admin.id, action: "COLLECTION_CREATE", entity: "Collection", entityId: collection.id, after: { name: collection.name } },
      });
      return ok({ id: collection.id });
    }
    return NextResponse.json({ ok: false, message: "kind harus category atau collection." }, { status: 400 });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Ubah kategori atau koleksi. */
export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = (await request.json()) as { kind?: string; id?: string } & Record<string, unknown>;
    if (!body.id) return NextResponse.json({ ok: false, message: "id wajib ada." }, { status: 400 });

    if (body.kind === "category") {
      const data = categorySchema.parse(body);
      await prisma.category.update({ where: { id: body.id }, data });
    } else if (body.kind === "collection") {
      const data = collectionSchema.parse(body);
      await prisma.collection.update({
        where: { id: body.id },
        data: {
          name: data.name,
          slug: data.slug,
          description: data.description,
          heroImage: data.heroImage,
          launchDate: data.launchDate ?? null,
          status: data.status,
        },
      });
    } else {
      return NextResponse.json({ ok: false, message: "kind tidak dikenal." }, { status: 400 });
    }
    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "TAXONOMY_UPDATE", entity: body.kind === "category" ? "Category" : "Collection", entityId: body.id },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}

/** Hapus kategori atau koleksi. Produk terkait dilepas relasinya (set null). */
export async function DELETE(request: Request) {
  try {
    const admin = await requireAdmin();
    const { kind, id } = (await request.json()) as { kind?: string; id?: string };
    if (!id) return NextResponse.json({ ok: false, message: "id wajib ada." }, { status: 400 });

    if (kind === "category") {
      await prisma.product.updateMany({ where: { categoryId: id }, data: { categoryId: null } });
      await prisma.category.delete({ where: { id } });
    } else if (kind === "collection") {
      await prisma.product.updateMany({ where: { collectionId: id }, data: { collectionId: null } });
      await prisma.collection.delete({ where: { id } });
    } else {
      return NextResponse.json({ ok: false, message: "kind tidak dikenal." }, { status: 400 });
    }
    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "TAXONOMY_DELETE", entity: kind === "category" ? "Category" : "Collection", entityId: id },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
