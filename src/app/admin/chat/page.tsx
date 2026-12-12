import { PageHeader } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { AdminChat } from "@/components/admin/admin-chat";

export const dynamic = "force-dynamic";

export default function AdminChatPage() {
  return (
    <div>
      <PageHeader
        title="Chat Pelanggan"
        subtitle="Balas pertanyaan pelanggan secara terpisah per pelanggan."
      />
      <Guide title="Petunjuk Chat Pelanggan">
        <ul>
          <li>Pilih percakapan di daftar kiri, lalu balas pada kolom pesan.</li>
          <li>Pesan baru masuk sebagai notifikasi admin (tipe CHAT).</li>
          <li>Pelanggan harus masuk untuk mengirim pesan; balasan muncul di widget chat pelanggan.</li>
        </ul>
      </Guide>
      <AdminChat />
    </div>
  );
}
