import { z } from "zod";

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_]{3,20}$/, "Username 3 sampai 20 karakter, huruf kecil, angka, dan garis bawah saja.");

export const passwordSchema = z
  .string()
  .min(8, "Password minimal 8 karakter.")
  .regex(/[A-Za-z]/, "Password harus berisi huruf.")
  .regex(/\d/, "Password harus berisi angka.");

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Nama lengkap wajib diisi."),
    username: usernameSchema,
    email: z.string().trim().toLowerCase().email("Masukkan email yang benar."),
    whatsapp: z.string().trim().min(8, "Nomor WhatsApp wajib diisi."),
    password: passwordSchema,
    confirm: z.string(),
  })
  .refine((data) => data.password === data.confirm, {
    path: ["confirm"],
    message: "Konfirmasi password tidak sama.",
  });

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Masukkan username atau email."),
  password: z.string().min(1, "Masukkan password."),
});

export const completeUsernameSchema = z.object({
  username: usernameSchema,
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email("Masukkan email yang benar."),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "Token wajib ada."),
    password: passwordSchema,
    confirm: z.string(),
  })
  .refine((data) => data.password === data.confirm, {
    path: ["confirm"],
    message: "Konfirmasi password tidak sama.",
  });

export const addressSchema = z.object({
  label: z.string().trim().min(1, "Label wajib diisi."),
  recipientName: z.string().trim().min(2, "Nama penerima wajib diisi."),
  whatsapp: z.string().trim().min(8, "Nomor WhatsApp wajib diisi."),
  province: z.string().trim().min(1, "Provinsi wajib diisi."),
  city: z.string().trim().min(1, "Kota wajib diisi."),
  district: z.string().trim().min(1, "Kecamatan wajib diisi."),
  postalCode: z.string().trim().min(4, "Kode pos wajib diisi."),
  fullAddress: z.string().trim().min(5, "Alamat lengkap wajib diisi."),
});

export const reviewSchema = z.object({
  orderItemId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  body: z.string().trim().min(5, "Tulis isi ulasan dulu."),
  photos: z.array(z.string().url()).max(3, "Foto maksimal 3.").optional().default([]),
});

export const returnSchema = z.object({
  orderId: z.string().min(1),
  reason: z.string().trim().min(10, "Tulis alasan retur minimal 10 karakter."),
  photos: z.array(z.string().url()).max(5).optional().default([]),
});

export const waitlistSchema = z.object({
  email: z.string().trim().toLowerCase().email("Masukkan email yang benar."),
  variantId: z.string().min(1),
});

export const checkoutSchema = z.object({
  recipientName: z.string().trim().min(2, "Nama penerima wajib diisi."),
  whatsapp: z.string().trim().min(8, "Nomor WhatsApp wajib diisi."),
  province: z.string().trim().min(1, "Provinsi wajib diisi."),
  city: z.string().trim().min(1, "Kota wajib diisi."),
  postalCode: z.string().trim().min(4, "Kode pos wajib diisi."),
  fullAddress: z.string().trim().min(5, "Alamat lengkap wajib diisi."),
  courier: z.string().trim().min(1, "Pilih ekspedisi."),
  courierService: z.string().trim().min(1, "Pilih layanan ekspedisi."),
  shippingFee: z.number().int().min(0),
  voucherCode: z.string().trim().optional().default(""),
  note: z.string().trim().max(500).optional().default(""),
  fulfillment: z.enum(["DELIVERY", "PICKUP"]).default("DELIVERY"),
});

/**
 * Metode pembayaran dan rekening tujuan (Bab 6 bagian C). Dipakai admin untuk
 * menambah atau mengubah metode; seluruh nilai divalidasi di server (Bab 8).
 */
export const paymentMethodSchema = z.object({
  type: z.enum(["TRANSFER_MANUAL", "QRIS", "VIRTUAL_ACCOUNT", "E_WALLET", "GATEWAY"]),
  provider: z.string().trim().min(2, "Nama bank atau penyedia wajib diisi."),
  logoUrl: z.string().trim().default(""),
  accountNumber: z.string().trim().default(""),
  accountName: z.string().trim().default(""),
  instructions: z.string().trim().max(1000).default(""),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

/** Bukti transfer manual dari pelanggan (Bab 6 bagian C dan P). */
export const paymentProofSchema = z.object({
  orderNumber: z.string().trim().min(1),
  paymentMethodId: z.string().trim().min(1, "Pilih metode pembayaran."),
  senderName: z.string().trim().min(2, "Nama pengirim wajib diisi."),
  proofUrl: z.string().trim().min(1, "Bukti pembayaran wajib diunggah."),
});

export const voucherSchema = z.object({
  code: z.string().trim().toUpperCase().min(3, "Kode voucher minimal 3 karakter."),
  type: z.enum(["PERSEN", "NOMINAL"]),
  value: z.number().int().min(1, "Nilai voucher wajib lebih dari 0."),
  minSpend: z.number().int().min(0).default(0),
  quota: z.number().int().min(1).nullable().optional(),
  scope: z.enum(["PUBLIK", "AKUN_TERTENTU"]).default("PUBLIK"),
  startAt: z.coerce.date(),
  endAt: z.coerce.date(),
  isActive: z.boolean().default(true),
});

export const productSchema = z
  .object({
    code: z.string().trim().toUpperCase().min(2, "Kode produk wajib diisi."),
    name: z.string().trim().min(3, "Nama produk wajib diisi."),
    slug: z.string().trim().toLowerCase().min(3, "Slug wajib diisi."),
    description: z.string().trim().min(10, "Deskripsi wajib diisi."),
    material: z.string().trim().min(1, "Material wajib diisi."),
    size: z.string().trim().min(1, "Ukuran wajib diisi."),
    texture: z.string().trim().min(1, "Tekstur wajib diisi."),
    draping: z.string().trim().min(1, "Draping wajib diisi."),
    finishing: z.string().trim().min(1, "Finishing wajib diisi."),
    careInstructions: z.string().trim().min(1, "Care instructions wajib diisi."),
    packaging: z.string().trim().min(1, "Packaging wajib diisi."),
    weightGram: z.number().int().min(1, "Berat wajib lebih dari 0."),
    basePrice: z.number().int().min(1, "Harga jual wajib lebih dari 0."),
    promoPrice: z.number().int().min(0).nullable().optional(),
    isFeatured: z.boolean().default(false),
    status: z.enum(["DRAFT", "PUBLISHED", "COMING_SOON", "ARCHIVED"]),
    seoTitle: z.string().trim().max(120).optional(),
    seoDescription: z.string().trim().max(200).optional(),
    categoryId: z.string().nullable().optional(),
    collectionId: z.string().nullable().optional(),
  })
  .refine(
    (data) => data.promoPrice == null || data.promoPrice < data.basePrice,
    { path: ["promoPrice"], message: "Promo harus lebih kecil dari harga normal." },
  );

export const variantSchema = z.object({
  id: z.string().optional(),
  productId: z.string().min(1),
  colorName: z.string().trim().min(1, "Nama warna wajib diisi."),
  colorHex: z.string().trim().regex(/^#[0-9A-Fa-f]{6}$/, "Kode warna harus HEX, contoh #EBCBD7."),
  sku: z.string().trim().toUpperCase().min(3, "SKU wajib diisi."),
  price: z.number().int().min(1, "Harga wajib lebih dari 0."),
  promoPrice: z.number().int().min(0).nullable().optional(),
  stokSiap: z.number().int().min(0).default(0),
  minimum: z.number().int().min(0).default(5),
  imageUrl: z.string().trim().optional(),
});

export const supplierSchema = z.object({
  name: z.string().trim().min(2, "Nama supplier wajib diisi."),
  contact: z.string().trim().min(2, "Kontak wajib diisi."),
  phone: z.string().trim().min(8, "Telepon wajib diisi."),
  email: z.string().trim().email().optional().or(z.literal("")),
  price: z.number().int().min(0),
  moq: z.number().int().min(1),
  leadTimeDays: z.number().int().min(0),
  qualityScore: z.number().int().min(1).max(5).default(3),
});

export const batchSchema = z.object({
  code: z.string().trim().toUpperCase().min(3, "Kode batch wajib diisi."),
  productId: z.string().min(1, "Produk wajib dipilih."),
  supplierId: z.string().nullable().optional(),
  qtyOrdered: z.number().int().min(1, "Jumlah produksi wajib lebih dari 0."),
  costMaterial: z.number().int().min(0).default(0),
  costLabel: z.number().int().min(0).default(0),
  costHangtag: z.number().int().min(0).default(0),
  costPackaging: z.number().int().min(0).default(0),
  costOther: z.number().int().min(0).default(0),
});

export const qcSchema = z
  .object({
    batchId: z.string().min(1),
    qtyReceived: z.number().int().min(0),
    qtyPassedQc: z.number().int().min(0),
    qcStatus: z.enum(["MENUNGGU", "LOLOS", "GAGAL"]),
    status: z.enum(["PROTOTYPE", "PRODUKSI", "QC", "SELESAI"]),
  })
  .refine((data) => data.qtyPassedQc <= data.qtyReceived, {
    path: ["qtyPassedQc"],
    message: "Jumlah lolos QC tidak boleh lebih dari jumlah diterima.",
  });

export const contentBlockSchema = z.object({
  key: z.string().trim().min(2),
  title: z.string().trim().min(2),
  body: z.string().trim().min(2),
  imageUrl: z.string().trim().default(""),
  layout: z.enum(["auto", "image-left", "image-right"]).default("auto"),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
  publishAt: z.coerce.date().nullable().optional(),
});

export const heroSlideSchema = z.object({
  imageUrl: z.string().trim().default(""),
  headline: z.string().trim().min(3, "Headline wajib diisi."),
  subheadline: z.string().trim().max(160).default(""),
  ctaLabel: z.string().trim().min(2, "Label CTA wajib diisi."),
  ctaUrl: z.string().trim().min(1, "Tautan CTA wajib diisi."),
  durationSec: z.number().int().min(3).max(10).default(5),
  sortOrder: z.number().int().min(0).default(0),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
  publishAt: z.coerce.date().nullable().optional(),
});

export const announcementSchema = z.object({
  text: z.string().trim().max(120, "Teks announcement maksimal 120 karakter."),
});

export const financeEntrySchema = z.object({
  date: z.coerce.date(),
  category: z.string().trim().min(2).default("Lainnya"),
  amount: z.number().int().min(1),
  note: z.string().trim().max(200).optional(),
  kind: z.enum(["pemasukan", "pengeluaran", "modal"]),
  batchId: z.string().nullable().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
