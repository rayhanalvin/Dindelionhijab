---
trigger: glob
globs: "**/*.prisma, **/prisma/**, **/*.sql"
description: "Skema Prisma Dindelion Hijab: model, enum, dan konvensi database (Bab 10)."
---

# Skema Database (Bab 10)

- Ikuti blok `schema.prisma` di Bab 10 PRD secara persis. Model: User, Account, VerificationToken, RateLimit, Address, Category, Collection, Product, Variant, Media, BagItem, WishlistItem, Order, OrderItem, Payment, WebhookEvent, Shipment, ReturnRequest, Refund, Review, Voucher, VoucherAssignment, StockMovement, Supplier, ProductionBatch, HppSnapshot, Expense, Capital, ProfitAllocation, Campaign, WaitlistEntry, HeroSlide, ContentBlock, SiteSetting, Notification, AuditLog.
- Enum: Role, ProductStatus, OrderStatus, PaymentStatus, ChannelType, StockMoveType, QcStatus, BatchStatus, ReturnStatus, VoucherType, VoucherScope.
- Stok per SKU disimpan di Variant: `stokSiap`, `reserved`, `terjual`, `cacat`, `minimum`. Stok tersedia = `stokSiap - reserved`.
- Nilai uang disimpan sebagai `Int` (Rupiah, tanpa desimal).
- Jangan mengubah nama model atau field tanpa memperbarui PRD terlebih dahulu.
- Konvensi unik/relasi: `[userId, variantId]` unik di BagItem, `[userId, productId]` unik di WishlistItem, `orderItemId` unik di Review, `eventKey` unik di WebhookEvent, `[type, refType, refId, variantId]` unik di StockMovement (pencegahan pencatatan ganda), `batchId` unik di Expense, `periodMonth` unik di ProfitAllocation, `[email, variantId]` unik di WaitlistEntry.
- Migrasi dengan `prisma migrate`. Koneksi Neon memakai pooler (`DATABASE_URL`) dan `DIRECT_URL`.
- Sertakan `.env.example` sesuai Bab 10 (hanya nama variabel, tanpa nilai rahasia).
- Semua variabel lingkungan hanya ada di server. Jangan pernah menaruh nilainya di file yang di-commit.
