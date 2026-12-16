import { readFile } from "fs/promises";
import path from "path";
import { renderInvoicePdf } from "../src/lib/invoice-pdf";

/**
 * Uji render PDF invoice di Node (bukan browser) untuk memastikan pustaka
 * benar-benar menghasilkan berkas PDF yang valid sebelum deploy.
 */
async function main() {
  const logoBuffer = await readFile(path.join(process.cwd(), "public", "logo.png"));
  const logoSrc = `data:image/png;base64,${logoBuffer.toString("base64")}`;
  const pdf = await renderInvoicePdf({
    invoiceNumber: "INV-DH-TEST",
    orderNumber: "DH-TEST",
    createdAt: new Date().toISOString(),
    paidAt: new Date().toISOString(),
    customerName: "Pelanggan Uji",
    customerEmail: "uji@example.com",
    customerPhone: "08123456789",
    address: "Jl. Uji No. 1, Kota Uji, Jawa Barat 40000",
    logoSrc,
    store: { name: "Dindelion Hijab", address: "Alamat toko uji", whatsapp: "0812", email: "care@example.com" },
    items: [
      { name: "Pashmina Viscose Modal", colorName: "Dusty Rose", sku: "DH-PVM-DR-180", qty: 2, unitPrice: 129000, lineTotal: 258000 },
    ],
    subtotal: 258000,
    discount: 20000,
    voucherCode: "UJI10",
    shippingFee: 18000,
    total: 256000,
    paymentMethod: "BCA",
    paymentStatus: "SETTLEMENT",
    shipment: { courier: "JNE", service: "REG", resi: "JNE123456789" },
    fulfillment: "DELIVERY",
  });
  const signature = Buffer.from(pdf).subarray(0, 5).toString("latin1");
  console.log(`PDF_BYTES=${pdf.length}`);
  console.log(`PDF_SIGNATURE=${signature}`);
  if (signature !== "%PDF-") {
    throw new Error("Hasil render bukan PDF yang valid.");
  }
  console.log("INVOICE_PDF_OK");
}

void main();
