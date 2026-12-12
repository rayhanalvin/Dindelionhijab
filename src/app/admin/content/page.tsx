import { PageHeader } from "@/components/admin/admin-ui";
import { ContentManager } from "@/components/admin/content-manager";
import { RunningImageManager } from "@/components/admin/running-image-manager";
import { CarouselManager } from "@/components/admin/carousel-manager";
import { adminContent } from "@/lib/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const { blocks, slides, runningImages } = await adminContent();

  return (
    <div>
      <PageHeader
        title="Website Content"
        subtitle="Kelola seluruh konten website: carousel, running image, announcement bar, bagian homepage, kontak, dan kebijakan. Perubahan langsung tersinkron ke halaman publik."
      />

      <div className="space-y-6">
        <CarouselManager slides={slides} />
        <RunningImageManager images={runningImages} />
        <ContentManager blocks={blocks} />
      </div>
    </div>
  );
}
