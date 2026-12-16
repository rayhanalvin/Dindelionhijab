import { Document, Image, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { createElement } from "react";
import { formatDateShort, formatRupiah } from "@/lib/format";

export interface InvoiceData {
  invoiceNumber: string;
  orderNumber: string;
  createdAt: string;
  paidAt: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  store: { name: string; address: string; whatsapp: string; email: string };
  logoSrc?: string | null;
  items: { name: string; colorName: string; sku: string; qty: number; unitPrice: number; lineTotal: number }[];
  subtotal: number;
  discount: number;
  voucherCode: string | null;
  shippingFee: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  shipment: { courier: string; service: string; resi: string | null } | null;
  fulfillment: string;
}

const PLUM = "#813A50";
const MAUVE = "#B78D9F";
const COCOA = "#594039";
const CREAM = "#FAF5EC";

const styles = StyleSheet.create({
  page: { paddingTop: 36, paddingBottom: 36, paddingHorizontal: 40, backgroundColor: "#FFFFFF", fontSize: 10, color: COCOA, fontFamily: "Helvetica" },
  header: { flexDirection: "row", justifyContent: "space-between", borderBottomWidth: 2, borderBottomColor: PLUM, paddingBottom: 12 },
  brandRow: { flexDirection: "row", alignItems: "center" },
  logo: { width: 46, height: 46, borderRadius: 23, marginRight: 10 },
  brand: { fontSize: 20, color: PLUM, fontFamily: "Times-Roman" },
  brandSub: { fontSize: 9, color: COCOA, marginTop: 2 },
  invoiceLabel: { fontSize: 16, color: PLUM, textAlign: "right", fontFamily: "Times-Roman" },
  metaRight: { fontSize: 9, textAlign: "right", marginTop: 2 },
  section: { marginTop: 16 },
  sectionTitle: { fontSize: 10, color: PLUM, marginBottom: 4, fontFamily: "Times-Bold" },
  row: { flexDirection: "row" },
  col: { flex: 1 },
  tableHead: { flexDirection: "row", backgroundColor: CREAM, paddingVertical: 6, paddingHorizontal: 6, marginTop: 6 },
  tableRow: { flexDirection: "row", paddingVertical: 6, paddingHorizontal: 6, borderBottomWidth: 0.5, borderBottomColor: MAUVE },
  cName: { flex: 4 },
  cQty: { flex: 1, textAlign: "center" },
  cPrice: { flex: 2, textAlign: "right" },
  cTotal: { flex: 2, textAlign: "right" },
  totals: { marginTop: 12, alignItems: "flex-end" },
  totalRow: { flexDirection: "row", width: 240, justifyContent: "space-between", paddingVertical: 2 },
  grand: { borderTopWidth: 1, borderTopColor: PLUM, marginTop: 4, paddingTop: 4 },
  grandText: { fontSize: 12, color: PLUM, fontFamily: "Times-Bold" },
  stamp: { marginTop: 14, alignSelf: "flex-end", borderWidth: 1.5, borderColor: "#5f7d55", color: "#5f7d55", paddingVertical: 4, paddingHorizontal: 12, fontSize: 12, fontFamily: "Times-Bold" },
  stampUnpaid: { borderColor: "#c08a2e", color: "#c08a2e" },
  footer: { position: "absolute", bottom: 28, left: 40, right: 40, borderTopWidth: 0.5, borderTopColor: MAUVE, paddingTop: 6, fontSize: 8, color: COCOA, textAlign: "center" },
});

function InvoiceDocument({ data }: { data: InvoiceData }) {
  const paid = data.paymentStatus === "SETTLEMENT";
  return createElement(
    Document,
    { title: `Invoice ${data.invoiceNumber}`, author: data.store.name },
    createElement(
      Page,
      { size: "A4", style: styles.page },
      createElement(
        View,
        { style: styles.header },
        createElement(
          View,
          { style: styles.brandRow },
          data.logoSrc
            ? createElement(Image, { style: styles.logo, src: data.logoSrc })
            : null,
          createElement(
            View,
            null,
            createElement(Text, { style: styles.brand }, data.store.name),
            createElement(Text, { style: styles.brandSub }, "Pashmina Viscose Modal"),
            data.store.address ? createElement(Text, { style: styles.brandSub }, data.store.address) : null,
            createElement(
              Text,
              { style: styles.brandSub },
              [data.store.whatsapp ? `WA ${data.store.whatsapp}` : "", data.store.email].filter(Boolean).join("  |  "),
            ),
          ),
        ),
        createElement(
          View,
          null,
          createElement(Text, { style: styles.invoiceLabel }, "INVOICE"),
          createElement(Text, { style: styles.metaRight }, data.invoiceNumber),
          createElement(Text, { style: styles.metaRight }, `No. Pesanan: ${data.orderNumber}`),
          createElement(Text, { style: styles.metaRight }, `Tanggal: ${formatDateShort(data.createdAt)}`),
        ),
      ),
      createElement(
        View,
        { style: styles.section },
        createElement(
          View,
          { style: styles.row },
          createElement(
            View,
            { style: styles.col },
            createElement(Text, { style: styles.sectionTitle }, "DITAGIHKAN KEPADA"),
            createElement(Text, null, data.customerName),
            createElement(Text, null, data.customerPhone),
            data.customerEmail ? createElement(Text, null, data.customerEmail) : null,
            createElement(Text, null, data.address),
          ),
          createElement(
            View,
            { style: styles.col },
            createElement(Text, { style: styles.sectionTitle }, "STATUS PEMBAYARAN"),
            createElement(Text, null, `Metode: ${data.paymentMethod}`),
            createElement(Text, null, `Status: ${paid ? "Lunas" : "Belum Lunas"}`),
            data.paidAt ? createElement(Text, null, `Dibayar: ${formatDateShort(data.paidAt)}`) : null,
            data.fulfillment === "PICKUP"
              ? createElement(Text, null, "Pengiriman: Ambil di Toko")
              : data.shipment
                ? createElement(Text, null, `Pengiriman: ${data.shipment.courier} ${data.shipment.service}${data.shipment.resi ? ` (${data.shipment.resi})` : ""}`)
                : null,
          ),
        ),
      ),
      createElement(
        View,
        { style: styles.tableHead },
        createElement(Text, { style: styles.cName }, "Produk"),
        createElement(Text, { style: styles.cQty }, "Jumlah"),
        createElement(Text, { style: styles.cPrice }, "Harga"),
        createElement(Text, { style: styles.cTotal }, "Total"),
      ),
      ...data.items.map((item) =>
        createElement(
          View,
          { style: styles.tableRow, key: item.sku + item.name },
          createElement(
            View,
            { style: styles.cName },
            createElement(Text, null, item.name),
            createElement(Text, { style: { fontSize: 8, color: MAUVE } }, `${item.colorName} - ${item.sku}`),
          ),
          createElement(Text, { style: styles.cQty }, String(item.qty)),
          createElement(Text, { style: styles.cPrice }, formatRupiah(item.unitPrice)),
          createElement(Text, { style: styles.cTotal }, formatRupiah(item.lineTotal)),
        ),
      ),
      createElement(
        View,
        { style: styles.totals },
        createElement(
          View,
          { style: styles.totalRow },
          createElement(Text, null, "Subtotal"),
          createElement(Text, null, formatRupiah(data.subtotal)),
        ),
        data.discount > 0
          ? createElement(
              View,
              { style: styles.totalRow },
              createElement(Text, null, `Diskon${data.voucherCode ? ` (${data.voucherCode})` : ""}`),
              createElement(Text, null, `-${formatRupiah(data.discount)}`),
            )
          : null,
        createElement(
          View,
          { style: styles.totalRow },
          createElement(Text, null, "Ongkir"),
          createElement(Text, null, formatRupiah(data.shippingFee)),
        ),
        createElement(
          View,
          { style: [styles.totalRow, styles.grand] },
          createElement(Text, { style: styles.grandText }, "TOTAL"),
          createElement(Text, { style: styles.grandText }, formatRupiah(data.total)),
        ),
      ),
      createElement(
        Text,
        { style: paid ? styles.stamp : [styles.stamp, styles.stampUnpaid] },
        paid ? "LUNAS" : "BELUM LUNAS",
      ),
      createElement(
        Text,
        { style: styles.footer, fixed: true },
        `Terima kasih telah berbelanja di ${data.store.name}. Invoice ini dibuat otomatis oleh sistem. Simpan sebagai bukti pembayaran yang sah.`,
      ),
    ),
  );
}

/** Render invoice menjadi buffer PDF (dipakai endpoint unduh dan cetak). */
export async function renderInvoicePdf(data: InvoiceData): Promise<Buffer> {
  return renderToBuffer(InvoiceDocument({ data }));
}
