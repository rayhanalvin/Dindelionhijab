import { PageHeader } from "@/components/admin/admin-ui";
import { AdminChat } from "@/components/admin/admin-chat";

export const dynamic = "force-dynamic";

export default function AdminChatPage() {
  return (
    <div>
      <PageHeader
        title="Chat Pelanggan"
        subtitle="Balas pertanyaan pelanggan secara terpisah per pelanggan. Pelanggan harus masuk untuk bisa berkomunikasi."
      />
      <AdminChat />
    </div>
  );
}
