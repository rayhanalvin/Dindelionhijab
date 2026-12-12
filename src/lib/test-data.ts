import type {
  AddressView,
  AuditLogView,
  BagItemView,
  BatchView,
  CampaignView,
  Category,
  Collection,
  CustomerView,
  FinanceEntry,
  InventoryRow,
  NotificationView,
  OrderView,
  Product,
  ProfitAllocationView,
  ReturnRequestView,
  Review,
  StockMovementView,
  SupplierView,
  VoucherView,
  WaitlistEntryView,
} from "./types";

/**
 * DATA UJI. Semua isi di sini jelas palsu dan hanya untuk menguji tampilan
 * sebelum rilis. Ganti dengan query Prisma pada Tahap 2. Lihat AGENTS.md Bab 9.
 */

export const categories: Category[] = [
  { id: "cat-1", name: "Pashmina", slug: "pashmina" },
  { id: "cat-2", name: "Hijab Instan", slug: "hijab-instan" },
  { id: "cat-3", name: "Bergo", slug: "bergo" },
];

export const collections: Collection[] = [
  {
    id: "col-1",
    name: "The Romantic Edit (uji)",
    slug: "the-romantic-edit",
    description:
      "Koleksi pashmina viscose modal dengan warna lembut untuk hari hari romantis. Data uji sebelum rilis.",
    heroImage: "",
    launchDate: "2026-11-01T00:00:00.000Z",
    status: "PUBLISHED",
    productSlugs: ["pashmina-viscose-modal-dusty-rose-uji", "pashmina-viscose-modal-mocha-latte-uji", "hijab-instan-dusty-rose-uji"],
  },
  {
    id: "col-2",
    name: "Everyday Basic (uji)",
    slug: "everyday-basic",
    description:
      "Warna netral yang mudah dipadukan untuk aktivitas harian. Data uji sebelum rilis.",
    heroImage: "",
    launchDate: "2026-12-20T00:00:00.000Z",
    status: "COMING_SOON",
    productSlugs: ["bergo-mocha-latte-uji"],
  },
];

const care =
  "Cuci tangan dengan air dingin. Jangan gunakan pemutih. Setrika suhu rendah. Jemur di tempat teduh.";

export const products: Product[] = [
  {
    id: "prod-1",
    code: "PVM",
    name: "Pashmina Viscose Modal (uji)",
    slug: "pashmina-viscose-modal-dusty-rose-uji",
    description:
      "Pashmina viscose modal dengan jatuh kain yang lembut dan mudah dibentuk. Data uji sebelum rilis.",
    material: "Viscose Modal 100%",
    size: "175 x 75 cm",
    texture: "Halus dengan sedikit kilau matte",
    draping: "Jatuh lembut dan mudah dibentuk",
    finishing: "Jahit tepi rapi dengan jahit tangan di ujung",
    careInstructions: care,
    packaging: "Box kraft dengan kartu perawatan",
    weightGram: 180,
    basePrice: 129000,
    promoPrice: 109000,
    isFeatured: true,
    status: "PUBLISHED",
    seoTitle: "Pashmina Viscose Modal Dusty Rose | Dindelion Hijab",
    seoDescription: "Pashmina viscose modal warna Dusty Rose, ukuran 175 x 75 cm.",
    categorySlug: "pashmina",
    collectionSlug: "the-romantic-edit",
    variants: [
      {
        id: "var-1",
        colorName: "Dusty Rose",
        colorHex: "#EBCBD7",
        sku: "DH-PVM-DRS-STD",
        price: 129000,
        promoPrice: 109000,
        stokSiap: 24,
        reserved: 3,
        terjual: 41,
        cacat: 1,
        minimum: 5,
      },
      {
        id: "var-2",
        colorName: "Mocha Latte",
        colorHex: "#594039",
        sku: "DH-PVM-MCL-STD",
        price: 129000,
        stokSiap: 12,
        reserved: 0,
        terjual: 28,
        cacat: 0,
        minimum: 5,
      },
      {
        id: "var-3",
        colorName: "Plum",
        colorHex: "#813A50",
        sku: "DH-PVM-PLM-STD",
        price: 135000,
        promoPrice: 119000,
        stokSiap: 3,
        reserved: 3,
        terjual: 19,
        cacat: 0,
        minimum: 5,
      },
    ],
    media: [
      {
        id: "med-1",
        url: "",
        type: "image",
        altText: "Foto produk Pashmina Viscose Modal warna Dusty Rose (uji)",
        variantId: "var-1",
        sortOrder: 0,
      },
      {
        id: "med-2",
        url: "",
        type: "image",
        altText: "Detail jahitan Pashmina Viscose Modal warna Dusty Rose (uji)",
        variantId: "var-1",
        sortOrder: 1,
      },
      {
        id: "med-3",
        url: "",
        type: "image",
        altText: "Foto produk Pashmina Viscose Modal warna Mocha Latte (uji)",
        variantId: "var-2",
        sortOrder: 0,
      },
      {
        id: "med-4",
        url: "",
        type: "image",
        altText: "Foto produk Pashmina Viscose Modal warna Plum (uji)",
        variantId: "var-3",
        sortOrder: 0,
      },
    ],
  },
  {
    id: "prod-2",
    code: "PVM",
    name: "Pashmina Viscose Modal Mocha (uji)",
    slug: "pashmina-viscose-modal-mocha-latte-uji",
    description:
      "Pashmina viscose modal warna Mocha Latte yang hangat dan netral. Data uji sebelum rilis.",
    material: "Viscose Modal 100%",
    size: "175 x 75 cm",
    texture: "Halus dengan sedikit kilau matte",
    draping: "Jatuh lembut dan mudah dibentuk",
    finishing: "Jahit tepi rapi dengan jahit tangan di ujung",
    careInstructions: care,
    packaging: "Box kraft dengan kartu perawatan",
    weightGram: 180,
    basePrice: 129000,
    isFeatured: true,
    status: "PUBLISHED",
    seoTitle: "Pashmina Viscose Modal Mocha Latte | Dindelion Hijab",
    seoDescription: "Pashmina viscose modal warna Mocha Latte, ukuran 175 x 75 cm.",
    categorySlug: "pashmina",
    collectionSlug: "the-romantic-edit",
    variants: [
      {
        id: "var-4",
        colorName: "Mocha Latte",
        colorHex: "#594039",
        sku: "DH-PVM-MCL-LNG",
        price: 139000,
        stokSiap: 18,
        reserved: 1,
        terjual: 22,
        cacat: 0,
        minimum: 5,
      },
    ],
    media: [
      {
        id: "med-5",
        url: "",
        type: "image",
        altText: "Foto produk Pashmina Viscose Modal Mocha Latte (uji)",
        variantId: "var-4",
        sortOrder: 0,
      },
    ],
  },
  {
    id: "prod-3",
    code: "HIN",
    name: "Hijab Instan Dusty Rose (uji)",
    slug: "hijab-instan-dusty-rose-uji",
    description:
      "Hijab instan praktis dengan warna Dusty Rose. Data uji sebelum rilis.",
    material: "Viscose Modal 100%",
    size: "All size",
    texture: "Halus dan adem",
    draping: "Rapi di wajah",
    finishing: "Jahit tepi rapi",
    careInstructions: care,
    packaging: "Plastik ziplock dengan kartu perawatan",
    weightGram: 150,
    basePrice: 99000,
    isFeatured: true,
    status: "PUBLISHED",
    seoTitle: "Hijab Instan Dusty Rose | Dindelion Hijab",
    seoDescription: "Hijab instan warna Dusty Rose, all size.",
    categorySlug: "hijab-instan",
    collectionSlug: "the-romantic-edit",
    variants: [
      {
        id: "var-5",
        colorName: "Dusty Rose",
        colorHex: "#EBCBD7",
        sku: "DH-HIN-DRS-ALL",
        price: 99000,
        promoPrice: 89000,
        stokSiap: 7,
        reserved: 0,
        terjual: 33,
        cacat: 1,
        minimum: 5,
      },
      {
        id: "var-6",
        colorName: "Plum",
        colorHex: "#813A50",
        sku: "DH-HIN-PLM-ALL",
        price: 99000,
        stokSiap: 0,
        reserved: 0,
        terjual: 25,
        cacat: 0,
        minimum: 5,
      },
    ],
    media: [
      {
        id: "med-6",
        url: "",
        type: "image",
        altText: "Foto produk Hijab Instan warna Dusty Rose (uji)",
        variantId: "var-5",
        sortOrder: 0,
      },
      {
        id: "med-7",
        url: "",
        type: "image",
        altText: "Foto produk Hijab Instan warna Plum (uji)",
        variantId: "var-6",
        sortOrder: 0,
      },
    ],
  },
  {
    id: "prod-4",
    code: "BRG",
    name: "Bergo Mocha Latte (uji)",
    slug: "bergo-mocha-latte-uji",
    description:
      "Bergo dengan warna Mocha Latte untuk aktivitas harian. Data uji sebelum rilis.",
    material: "Viscose Modal 100%",
    size: "All size",
    texture: "Halus dan adem",
    draping: "Rapi dan pas di kepala",
    finishing: "Jahit tepi rapi",
    careInstructions: care,
    packaging: "Plastik ziplock dengan kartu perawatan",
    weightGram: 160,
    basePrice: 115000,
    isFeatured: false,
    status: "COMING_SOON",
    seoTitle: "Bergo Mocha Latte | Dindelion Hijab",
    seoDescription: "Bergo warna Mocha Latte, all size.",
    categorySlug: "bergo",
    collectionSlug: "everyday-basic",
    variants: [
      {
        id: "var-7",
        colorName: "Mocha Latte",
        colorHex: "#594039",
        sku: "DH-BRG-MCL-ALL",
        price: 115000,
        stokSiap: 0,
        reserved: 0,
        terjual: 0,
        cacat: 0,
        minimum: 5,
      },
    ],
    media: [
      {
        id: "med-8",
        url: "",
        type: "image",
        altText: "Foto produk Bergo warna Mocha Latte (uji)",
        variantId: "var-7",
        sortOrder: 0,
      },
    ],
  },
];

export const reviews: Review[] = [
  {
    id: "rev-1",
    productSlug: "pashmina-viscose-modal-dusty-rose-uji",
    userName: "Rania (uji)",
    rating: 5,
    body: "Bahannya jatuh lembut dan warnanya sesuai. Data uji sebelum rilis.",
    photos: [],
    isApproved: true,
    verified: true,
    createdAt: "2026-11-20T03:00:00.000Z",
  },
  {
    id: "rev-2",
    productSlug: "pashmina-viscose-modal-dusty-rose-uji",
    userName: "Sinta (uji)",
    rating: 4,
    body: "Nyaman dipakai seharian. Data uji sebelum rilis.",
    photos: [],
    isApproved: false,
    verified: true,
    createdAt: "2026-11-25T06:30:00.000Z",
  },
  {
    id: "rev-3",
    productSlug: "hijab-instan-dusty-rose-uji",
    userName: "Dewi (uji)",
    rating: 5,
    body: "Praktis dan rapi. Data uji sebelum rilis.",
    photos: [],
    isApproved: true,
    verified: true,
    createdAt: "2026-11-28T02:15:00.000Z",
  },
];

export const orders: OrderView[] = [
  {
    id: "ord-1",
    orderNumber: "DH-20261201-A1B2C",
    channel: "WEBSITE",
    status: "SHIPPED",
    subtotal: 258000,
    discount: 20000,
    shippingFee: 18000,
    total: 256000,
    recipientName: "Rania Putri (uji)",
    whatsapp: "0800XXXXXXXX",
    city: "Bandung",
    province: "Jawa Barat",
    courier: "JNE",
    courierService: "REG",
    resi: "JNE1234567890",
    trackingStatus: "Dalam perjalanan ke kota tujuan",
    resiHistory: [
      { time: "2026-12-01T09:00:00.000Z", description: "Pesanan dibuat, menunggu pembayaran." },
      { time: "2026-12-01T09:12:00.000Z", description: "Pembayaran diterima." },
      { time: "2026-12-02T02:00:00.000Z", description: "Pesanan dikemas." },
      { time: "2026-12-02T08:00:00.000Z", description: "Pesanan diserahkan ke JNE REG." },
      { time: "2026-12-03T01:00:00.000Z", description: "Dalam perjalanan ke kota tujuan." },
    ],
    createdAt: "2026-12-01T09:00:00.000Z",
    paymentDueAt: "2026-12-02T09:00:00.000Z",
    paidAt: "2026-12-01T09:12:00.000Z",
    items: [
      {
        id: "oi-1",
        productName: "Pashmina Viscose Modal (uji)",
        colorName: "Dusty Rose",
        sku: "DH-PVM-DRS-STD",
        unitPrice: 109000,
        qty: 2,
        lineTotal: 218000,
      },
      {
        id: "oi-2",
        productName: "Hijab Instan Dusty Rose (uji)",
        colorName: "Dusty Rose",
        sku: "DH-HIN-DRS-ALL",
        unitPrice: 89000,
        qty: 1,
        lineTotal: 89000,
      },
    ],
  },
  {
    id: "ord-2",
    orderNumber: "DH-20261205-K3L4M",
    channel: "WHATSAPP",
    status: "PAID",
    subtotal: 139000,
    discount: 0,
    shippingFee: 15000,
    total: 154000,
    recipientName: "Sinta Lestari (uji)",
    whatsapp: "0800XXXXXXXX",
    city: "Jakarta Selatan",
    province: "DKI Jakarta",
    courier: "SiCepat",
    courierService: "REG",
    createdAt: "2026-12-05T04:00:00.000Z",
    paymentDueAt: "2026-12-06T04:00:00.000Z",
    paidAt: "2026-12-05T04:20:00.000Z",
    items: [
      {
        id: "oi-3",
        productName: "Pashmina Viscose Modal Mocha (uji)",
        colorName: "Mocha Latte",
        sku: "DH-PVM-MCL-LNG",
        unitPrice: 139000,
        qty: 1,
        lineTotal: 139000,
      },
    ],
  },
  {
    id: "ord-3",
    orderNumber: "DH-20261207-N5O6P",
    channel: "SHOPEE",
    status: "COMPLETED",
    subtotal: 99000,
    discount: 0,
    shippingFee: 0,
    total: 99000,
    recipientName: "Dewi Anggraini (uji)",
    whatsapp: "0800XXXXXXXX",
    city: "Surabaya",
    province: "Jawa Timur",
    courier: "Shopee Express",
    courierService: "Reguler",
    resi: "SPX0987654321",
    trackingStatus: "Terkirim",
    resiHistory: [
      { time: "2026-12-07T02:00:00.000Z", description: "Pesanan manual dicatat sebagai Paid." },
      { time: "2026-12-08T02:00:00.000Z", description: "Pesanan dikirim." },
      { time: "2026-12-09T05:00:00.000Z", description: "Pesanan diterima." },
    ],
    createdAt: "2026-12-07T02:00:00.000Z",
    paidAt: "2026-12-07T02:00:00.000Z",
    items: [
      {
        id: "oi-4",
        productName: "Hijab Instan Dusty Rose (uji)",
        colorName: "Dusty Rose",
        sku: "DH-HIN-DRS-ALL",
        unitPrice: 99000,
        qty: 1,
        lineTotal: 99000,
      },
    ],
  },
  {
    id: "ord-4",
    orderNumber: "DH-20261211-Q7R8S",
    channel: "APLIKASI",
    status: "PENDING_PAYMENT",
    subtotal: 119000,
    discount: 0,
    shippingFee: 20000,
    total: 139000,
    recipientName: "Ayu Permata (uji)",
    whatsapp: "0800XXXXXXXX",
    city: "Yogyakarta",
    province: "DI Yogyakarta",
    courier: "JNE",
    courierService: "REG",
    createdAt: "2026-12-11T07:30:00.000Z",
    paymentDueAt: "2026-12-12T07:30:00.000Z",
    items: [
      {
        id: "oi-5",
        productName: "Pashmina Viscose Modal (uji)",
        colorName: "Plum",
        sku: "DH-PVM-PLM-STD",
        unitPrice: 119000,
        qty: 1,
        lineTotal: 119000,
      },
    ],
  },
];

export const addresses: AddressView[] = [
  {
    id: "addr-1",
    label: "Rumah",
    recipientName: "Rania Putri (uji)",
    whatsapp: "0800XXXXXXXX",
    province: "Jawa Barat",
    city: "Bandung",
    district: "Coblong",
    postalCode: "40111",
    fullAddress: "Jalan Contoh No. 0, Coblong (uji)",
    isDefault: true,
  },
  {
    id: "addr-2",
    label: "Kantor",
    recipientName: "Rania Putri (uji)",
    whatsapp: "0800XXXXXXXX",
    province: "DKI Jakarta",
    city: "Jakarta Selatan",
    district: "Kebayoran Baru",
    postalCode: "12110",
    fullAddress: "Jalan Kantor Contoh No. 0, Kebayoran Baru (uji)",
    isDefault: false,
  },
];

export const bagItems: BagItemView[] = [
  {
    variantId: "var-1",
    productSlug: "pashmina-viscose-modal-dusty-rose-uji",
    productName: "Pashmina Viscose Modal (uji)",
    colorName: "Dusty Rose",
    colorHex: "#EBCBD7",
    sku: "DH-PVM-DRS-STD",
    price: 129000,
    promoPrice: 109000,
    stokSiap: 24,
    reserved: 3,
    qty: 2,
    selected: true,
  },
  {
    variantId: "var-5",
    productSlug: "hijab-instan-dusty-rose-uji",
    productName: "Hijab Instan Dusty Rose (uji)",
    colorName: "Dusty Rose",
    colorHex: "#EBCBD7",
    sku: "DH-HIN-DRS-ALL",
    price: 99000,
    promoPrice: 89000,
    stokSiap: 7,
    reserved: 0,
    qty: 1,
    selected: false,
  },
];

export const vouchers: VoucherView[] = [
  {
    id: "vcr-1",
    code: "ROMANTIC20",
    type: "NOMINAL",
    value: 20000,
    minSpend: 200000,
    quota: 100,
    usedCount: 34,
    scope: "PUBLIK",
    startAt: "2026-11-01T00:00:00.000Z",
    endAt: "2026-12-31T23:59:59.000Z",
    isActive: true,
  },
  {
    id: "vcr-2",
    code: "KAMU10",
    type: "PERSEN",
    value: 10,
    minSpend: 150000,
    quota: 200,
    usedCount: 200,
    scope: "PUBLIK",
    startAt: "2026-11-15T00:00:00.000Z",
    endAt: "2026-12-15T23:59:59.000Z",
    isActive: true,
  },
  {
    id: "vcr-3",
    code: "VIPLOVE",
    type: "NOMINAL",
    value: 50000,
    minSpend: 300000,
    scope: "AKUN_TERTENTU",
    startAt: "2026-12-01T00:00:00.000Z",
    endAt: "2027-01-31T23:59:59.000Z",
    isActive: true,
    usedCount: 0,
  },
];

export const returnRequests: ReturnRequestView[] = [
  {
    id: "ret-1",
    orderNumber: "DH-20261207-N5O6P",
    reason: "Ukuran tidak sesuai harapan. Data uji sebelum rilis.",
    photos: [],
    status: "DIAJUKAN",
    createdAt: "2026-12-10T03:00:00.000Z",
  },
];

export const customers: CustomerView[] = [
  {
    id: "cust-1",
    name: "Rania Putri (uji)",
    username: "rania",
    email: "rania@contoh.test",
    whatsapp: "0800XXXXXXXX",
    city: "Bandung",
    totalSpend: 2450000,
    completedOrders: 4,
    favoriteProduct: "Pashmina Viscose Modal (uji)",
    segment: "VIP",
    reviewCount: 2,
    ticketCount: 0,
    createdAt: "2026-06-01T00:00:00.000Z",
  },
  {
    id: "cust-2",
    name: "Sinta Lestari (uji)",
    username: "sinta",
    email: "sinta@contoh.test",
    whatsapp: "0800XXXXXXXX",
    city: "Jakarta Selatan",
    totalSpend: 640000,
    completedOrders: 2,
    favoriteProduct: "Pashmina Viscose Modal Mocha (uji)",
    segment: "Repeat",
    reviewCount: 1,
    ticketCount: 1,
    createdAt: "2026-08-12T00:00:00.000Z",
  },
  {
    id: "cust-3",
    name: "Dewi Anggraini (uji)",
    username: "dewi",
    email: "dewi@contoh.test",
    whatsapp: "0800XXXXXXXX",
    city: "Surabaya",
    totalSpend: 99000,
    completedOrders: 1,
    favoriteProduct: "Hijab Instan Dusty Rose (uji)",
    segment: "Baru",
    reviewCount: 1,
    ticketCount: 0,
    createdAt: "2026-12-07T00:00:00.000Z",
  },
];

export const suppliers: SupplierView[] = [
  {
    id: "sup-1",
    name: "Supplier Kain Contoh (uji)",
    contact: "Bagian Produksi (uji)",
    phone: "0800XXXXXXXX",
    price: 62000,
    moq: 100,
    leadTimeDays: 14,
    qualityScore: 4,
  },
  {
    id: "sup-2",
    name: "Supplier Konveksi Contoh (uji)",
    contact: "Bagian Jahit (uji)",
    phone: "0800XXXXXXXX",
    price: 68000,
    moq: 60,
    leadTimeDays: 10,
    qualityScore: 5,
  },
];

export const batches: BatchView[] = [
  {
    id: "bat-1",
    code: "BATCH-2026-001",
    productName: "Pashmina Viscose Modal (uji)",
    supplierName: "Supplier Kain Contoh (uji)",
    qtyOrdered: 120,
    qtyReceived: 120,
    qtyPassedQc: 116,
    qcStatus: "LOLOS",
    status: "SELESAI",
    costMaterial: 6200000,
    costLabel: 480000,
    costHangtag: 240000,
    costPackaging: 360000,
    costOther: 120000,
    createdAt: "2026-10-15T00:00:00.000Z",
  },
  {
    id: "bat-2",
    code: "BATCH-2026-002",
    productName: "Hijab Instan Dusty Rose (uji)",
    supplierName: "Supplier Konveksi Contoh (uji)",
    qtyOrdered: 80,
    qtyReceived: 80,
    qtyPassedQc: 0,
    qcStatus: "MENUNGGU",
    status: "QC",
    costMaterial: 4200000,
    costLabel: 320000,
    costHangtag: 160000,
    costPackaging: 240000,
    costOther: 80000,
    createdAt: "2026-11-28T00:00:00.000Z",
  },
];

export const inventory: InventoryRow[] = [
  {
    variantId: "var-1",
    productName: "Pashmina Viscose Modal (uji)",
    colorName: "Dusty Rose",
    colorHex: "#EBCBD7",
    sku: "DH-PVM-DRS-STD",
    stokSiap: 24,
    reserved: 3,
    terjual: 41,
    cacat: 1,
    minimum: 5,
    hppUnit: 62000,
  },
  {
    variantId: "var-2",
    productName: "Pashmina Viscose Modal (uji)",
    colorName: "Mocha Latte",
    colorHex: "#594039",
    sku: "DH-PVM-MCL-STD",
    stokSiap: 12,
    reserved: 0,
    terjual: 28,
    cacat: 0,
    minimum: 5,
    hppUnit: 62000,
  },
  {
    variantId: "var-3",
    productName: "Pashmina Viscose Modal (uji)",
    colorName: "Plum",
    colorHex: "#813A50",
    sku: "DH-PVM-PLM-STD",
    stokSiap: 3,
    reserved: 3,
    terjual: 19,
    cacat: 0,
    minimum: 5,
    hppUnit: 62000,
  },
  {
    variantId: "var-5",
    productName: "Hijab Instan Dusty Rose (uji)",
    colorName: "Dusty Rose",
    colorHex: "#EBCBD7",
    sku: "DH-HIN-DRS-ALL",
    stokSiap: 7,
    reserved: 0,
    terjual: 33,
    cacat: 1,
    minimum: 5,
    hppUnit: 58000,
  },
  {
    variantId: "var-6",
    productName: "Hijab Instan Dusty Rose (uji)",
    colorName: "Plum",
    colorHex: "#813A50",
    sku: "DH-HIN-PLM-ALL",
    stokSiap: 0,
    reserved: 0,
    terjual: 25,
    cacat: 0,
    minimum: 5,
    hppUnit: 58000,
  },
];

export const stockMovements: StockMovementView[] = [
  {
    id: "sm-1",
    sku: "DH-PVM-DRS-STD",
    colorName: "Dusty Rose",
    type: "MASUK",
    qty: 116,
    refType: "BATCH",
    refId: "BATCH-2026-001",
    note: "Hasil QC lolos dari batch 2026-001",
    createdAt: "2026-10-25T00:00:00.000Z",
  },
  {
    id: "sm-2",
    sku: "DH-PVM-DRS-STD",
    colorName: "Dusty Rose",
    type: "RESERVASI",
    qty: -2,
    refType: "ORDER",
    refId: "DH-20261201-A1B2C",
    note: "Reservasi saat checkout",
    createdAt: "2026-12-01T09:00:00.000Z",
  },
  {
    id: "sm-3",
    sku: "DH-PVM-DRS-STD",
    colorName: "Dusty Rose",
    type: "ALOKASI_TERJUAL",
    qty: -2,
    refType: "ORDER",
    refId: "DH-20261201-A1B2C",
    note: "Alokasi setelah pembayaran Paid",
    createdAt: "2026-12-01T09:12:00.000Z",
  },
  {
    id: "sm-4",
    sku: "DH-HIN-DRS-ALL",
    colorName: "Dusty Rose",
    type: "CACAT",
    qty: -1,
    refType: "BATCH",
    refId: "BATCH-2026-002",
    note: "Satu unit cacat jahitan",
    createdAt: "2026-11-28T02:00:00.000Z",
  },
];

export const financeEntries: FinanceEntry[] = [
  { id: "fin-1", date: "2026-11-01T00:00:00.000Z", category: "Modal awal", amount: 25000000, note: "Setoran modal (uji)", kind: "modal" },
  { id: "fin-2", date: "2026-12-01T09:12:00.000Z", category: "Penjualan", amount: 256000, note: "Pesanan DH-20261201-A1B2C", kind: "pemasukan" },
  { id: "fin-3", date: "2026-12-05T04:20:00.000Z", category: "Penjualan", amount: 154000, note: "Pesanan DH-20261205-K3L4M", kind: "pemasukan" },
  { id: "fin-4", date: "2026-10-15T00:00:00.000Z", category: "Batch produksi", amount: 7400000, note: "BATCH-2026-001", kind: "pengeluaran" },
  { id: "fin-5", date: "2026-12-02T00:00:00.000Z", category: "Marketing", amount: 750000, note: "Iklan contoh (uji)", kind: "pengeluaran" },
];

export const profitAllocations: ProfitAllocationView[] = [
  {
    periodMonth: "2026-11",
    totalProfit: 10000000,
    reinvestasi: 6000000,
    founder: 2000000,
    cadangan: 1000000,
    marketingRd: 1000000,
  },
];

export const campaigns: CampaignView[] = [
  {
    id: "cmp-1",
    name: "The Romantic Edit Launch (uji)",
    type: "Campaign",
    description: "Peluncuran koleksi The Romantic Edit. Data uji sebelum rilis.",
    startAt: "2026-11-01T00:00:00.000Z",
    endAt: "2026-12-31T23:59:59.000Z",
    isActive: true,
  },
  {
    id: "cmp-2",
    name: "Ramadan Series (uji)",
    type: "Content Calendar",
    description: "Persiapan konten Ramadan. Data uji sebelum rilis.",
    startAt: "2027-02-01T00:00:00.000Z",
    endAt: "2027-03-31T23:59:59.000Z",
    isActive: false,
  },
];

export const waitlistEntries: WaitlistEntryView[] = [
  {
    id: "wl-1",
    email: "uji@contoh.test",
    productName: "Bergo Mocha Latte (uji)",
    colorName: "Mocha Latte",
  },
];

export const notifications: NotificationView[] = [
  {
    id: "ntf-1",
    type: "ORDER",
    title: "Pesanan baru DH-20261211-Q7R8S",
    body: "Pesanan menunggu pembayaran sebelum 24 jam.",
    createdAt: "2026-12-11T07:30:00.000Z",
  },
  {
    id: "ntf-2",
    type: "STOCK_MIN",
    title: "Stok DH-PVM-PLM-STD di bawah minimum",
    body: "Stok tersedia 0 dari minimum 5.",
    createdAt: "2026-12-10T01:00:00.000Z",
  },
  {
    id: "ntf-3",
    type: "WEBHOOK_FAIL",
    title: "Notifikasi pembayaran DH-20261205-K3L4M ditolak",
    body: "Tanda tangan tidak cocok. Kejadian dicatat.",
    readAt: "2026-12-05T05:00:00.000Z",
    createdAt: "2026-12-05T04:40:00.000Z",
  },
  {
    id: "ntf-4",
    type: "COMPLAINT",
    title: "Komplain dari Dewi Anggraini (uji)",
    body: "Menunggu balasan admin.",
    createdAt: "2026-12-10T03:05:00.000Z",
  },
];

export const auditLogs: AuditLogView[] = [
  { id: "aud-1", actor: "admin (uji)", action: "PRODUCT_PRICE_UPDATE", entity: "Product", entityId: "prod-1", createdAt: "2026-12-01T01:00:00.000Z" },
  { id: "aud-2", actor: "admin (uji)", action: "ORDER_STATUS_UPDATE", entity: "Order", entityId: "DH-20261201-A1B2C", createdAt: "2026-12-02T08:00:00.000Z" },
  { id: "aud-3", actor: "admin (uji)", action: "SETTINGS_PAYMENT_UPDATE", entity: "SiteSetting", entityId: "payment", createdAt: "2026-12-03T02:00:00.000Z" },
];

export const kpiSeries = [
  { label: "1 Des", omzet: 512000, laba: 168000 },
  { label: "2 Des", omzet: 388000, laba: 121000 },
  { label: "3 Des", omzet: 640000, laba: 214000 },
  { label: "4 Des", omzet: 298000, laba: 88000 },
  { label: "5 Des", omzet: 724000, laba: 246000 },
  { label: "6 Des", omzet: 566000, laba: 188000 },
  { label: "7 Des", omzet: 812000, laba: 292000 },
];

export const colorOptions = products
  .filter((p) => p.status === "PUBLISHED")
  .flatMap((p) => p.variants.map((v) => ({ colorName: v.colorName, colorHex: v.colorHex })))
  .filter((v, i, arr) => arr.findIndex((x) => x.colorName === v.colorName) === i);

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getCollectionBySlug(slug: string): Collection | undefined {
  return collections.find((c) => c.slug === slug);
}

export function getProductsByCollection(slug: string): Product[] {
  return products.filter(
    (p) => p.collectionSlug === slug && p.status === "PUBLISHED",
  );
}

export function getOrderByNumber(orderNumber: string): OrderView | undefined {
  return orders.find((o) => o.orderNumber === orderNumber.toUpperCase());
}

export function getApprovedReviews(slug: string): Review[] {
  return reviews.filter((r) => r.productSlug === slug && r.isApproved);
}

export function relatedProducts(slug: string): Product[] {
  const current = getProductBySlug(slug);
  if (!current) return [];
  return products
    .filter(
      (p) => p.slug !== slug && p.status === "PUBLISHED" && p.collectionSlug === current.collectionSlug,
    )
    .concat(products.filter((p) => p.slug !== slug && p.status === "PUBLISHED" && p.collectionSlug !== current.collectionSlug))
    .filter((p, i, arr) => arr.findIndex((x) => x.slug === p.slug) === i)
    .slice(0, 3);
}

export const heroSlides = [
  {
    id: "hs-1",
    imageUrl: "",
    headline: "Style Your Every Day",
    subheadline: "Pashmina Viscose Modal untuk harimu. Koleksi The Romantic Edit sudah tersedia.",
    ctaLabel: "Lihat Koleksi",
    ctaUrl: "/explore/collections/the-romantic-edit",
    durationSec: 5,
    status: "PUBLISHED",
    publishAt: "2026-11-01T00:00:00.000Z",
  },
  {
    id: "hs-2",
    imageUrl: "",
    headline: "Lembut untuk Hari Panjangmu",
    subheadline: "Viscose modal yang jatuh lembut dan nyaman dipakai seharian.",
    ctaLabel: "Jelajahi Katalog",
    ctaUrl: "/explore",
    durationSec: 6,
    status: "PUBLISHED",
    publishAt: "2026-11-01T00:00:00.000Z",
  },
  {
    id: "hs-3",
    imageUrl: "",
    headline: "Warna Lembut, Gaya Hangat",
    subheadline: "Dusty Rose, Mocha Latte, dan Plum untuk gaya harianmu.",
    ctaLabel: "Lihat Warna",
    ctaUrl: "/explore",
    durationSec: 5,
    status: "PUBLISHED",
    publishAt: "2026-11-01T00:00:00.000Z",
  },
];

export const announcement = "";

export const siteContents = {
  brandStory:
    "Dindelion Hijab membuat pashmina viscose modal dengan warna lembut untuk harimu. Kami memilih kain yang jatuh lembut, jahitan rapi, dan warna yang mudah dipadukan. Data uji sebelum rilis.",
  vision:
    "Menjadi pilihan utama pashmina viscose modal di Indonesia dengan warna dan kualitas yang konsisten. Data uji sebelum rilis.",
  mission: [
    "Memilih kain viscose modal yang nyaman dipakai seharian.",
    "Menjaga kerapian jahitan dan konsistensi warna di setiap batch.",
    "Melayani pelanggan dengan ramah dan jelas.",
  ],
  values: [
    { title: "Kualitas", body: "Setiap batch melewati pemeriksaan sebelum masuk stok jual." },
    { title: "Warna Konsisten", body: "Warna dijaga sama antar batch dan di seluruh kanal." },
    { title: "Ramah", body: "Kami menjawab pertanyaanmu dengan jelas dan cepat." },
  ],
  journey: [
    { year: "2024", title: "Awal Produksi", body: "Batch pertama pashmina viscose modal dibuat." },
    { year: "2025", title: "Toko Offline", body: "Melayani pelanggan langsung di toko." },
    { year: "2026", title: "Website dan Aplikasi", body: "Belanja dan melacak pesanan dari satu tempat." },
  ],
  quality:
    "Setiap unit diperiksa sebelum dikirim. Kami mencatat catatan cacat dan menggantinya bila perlu. Data uji sebelum rilis.",
  material:
    "Viscose modal adalah serat yang lembut, adem, dan jatuh dengan ringan. Cocok untuk hijab harian karena mudah dibentuk dan tidak kaku.",
  styleInspiration: [
    {
      id: "si-1",
      title: "OOTD Netral untuk Kerja (uji)",
      body: "Padukan pashmina warna Mocha Latte dengan kemeja putih dan celana netral. Data uji sebelum rilis.",
      productSlugs: ["pashmina-viscose-modal-mocha-latte-uji"],
    },
    {
      id: "si-2",
      title: "Tutorial Pashmina Simple (uji)",
      body: "Langkah singkat melipat pashmina agar rapi di wajah. Data uji sebelum rilis.",
      productSlugs: ["pashmina-viscose-modal-dusty-rose-uji"],
    },
    {
      id: "si-3",
      title: "Warna Lembut untuk Hari Cerah (uji)",
      body: "Dusty Rose dan Plum untuk kesan hangat. Data uji sebelum rilis.",
      productSlugs: ["pashmina-viscose-modal-dusty-rose-uji", "hijab-instan-dusty-rose-uji"],
    },
  ],
  faqs: [
    {
      q: "Bagaimana cara merawat pashmina viscose modal?",
      a: "Cuci tangan dengan air dingin, jangan gunakan pemutih, setrika suhu rendah, dan jemur di tempat teduh.",
    },
    {
      q: "Berapa lama pesanan dikirim?",
      a: "Pesanan dikemas dalam 1 sampai 2 hari kerja setelah pembayaran lunas, lalu dikirim lewat ekspedisi pilihanmu.",
    },
    {
      q: "Apakah bisa mengajukan retur?",
      a: "Bisa, maksimal 7 hari setelah pesanan berstatus Delivered. Refund dilakukan penuh per pesanan.",
    },
    {
      q: "Metode pembayaran apa saja yang tersedia?",
      a: "QRIS, virtual account, transfer bank, dan e-wallet lewat Midtrans.",
    },
  ],
  guides: {
    pembelian: [
      "Pilih produk dan warna di Explore, lalu tambahkan ke tas belanja.",
      "Buka tas belanja, centang produk yang ingin dibayar, lalu lanjut ke checkout.",
      "Isi identitas penerima dan alamat, pilih ekspedisi, lalu buat pesanan.",
    ],
    pembayaran: [
      "Pilih metode pembayaran di halaman Midtrans.",
      "Selesaikan pembayaran sebelum 24 jam sejak pesanan dibuat.",
      "Status berubah menjadi Paid setelah notifikasi pembayaran diterima.",
    ],
    pengiriman: [
      "Ongkir dihitung dari kota dan kode pos tujuan.",
      "Nomor resi tampil di Track Order setelah admin mengisi atau ekspedisi mengabari.",
    ],
    retur: [
      "Ajukan retur dari menu Return & Refund maksimal 7 hari setelah Delivered.",
      "Sertakan alasan dan foto produk.",
      "Admin meninjau pengajuan, lalu refund diproses penuh per pesanan.",
    ],
    privasi:
      "Kami memakai data pribadimu hanya untuk memproses pesanan dan menjawab pertanyaanmu. Data pribadi hanya ditampilkan kepada pemilik akun dan admin. Data uji sebelum rilis.",
    terms:
      "Dengan berbelanja di Dindelion Hijab, kamu setuju pada aturan pembelian, pembayaran, pengiriman, dan retur yang berlaku. Data uji sebelum rilis.",
  },
  contacts: {
    whatsapp: "0800XXXXXXXX",
    email: "care@contoh.test",
    instagram: "https://instagram.com/dindelionhijab",
    tiktok: "https://tiktok.com/@dindelionhijab",
  },
  storeProfile: {
    name: "Dindelion Hijab (uji)",
    address: "Kecamatan Contoh, Kota Contoh (uji)",
    whatsapp: "0800XXXXXXXX",
    email: "care@contoh.test",
  },
};

export const couriers = [
  { id: "jne", name: "JNE", services: [{ name: "REG", cost: 18000, eta: "2 sampai 3 hari" }] },
  { id: "sic", name: "SiCepat", services: [{ name: "REG", cost: 15000, eta: "2 sampai 4 hari" }] },
  { id: "jnt", name: "J&T Express", services: [{ name: "EZ", cost: 17000, eta: "3 sampai 4 hari" }] },
];

export const paymentChannels = [
  { id: "qris", name: "QRIS", note: "Scan sekali, berlaku semua e-wallet" },
  { id: "va", name: "Virtual Account", note: "BCA, BNI, BRI, Mandiri" },
  { id: "transfer", name: "Transfer Bank", note: "Transfer manual sesuai nominal" },
  { id: "ewallet", name: "E-Wallet", note: "GoPay, OVO, DANA, ShopeePay" },
];
