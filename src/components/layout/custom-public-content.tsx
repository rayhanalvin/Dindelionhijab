"use client";

import { usePathname } from "next/navigation";
import { EditorialSection } from "@/components/ui/editorial-section";
import { Section } from "@/components/ui/section";

export interface CustomPublicBlock {
  key: string;
  title: string;
  body: string;
  imageUrl: string;
  layout: string;
}

export function CustomPublicContent({ blocks }: { blocks: CustomPublicBlock[] }) {
  const pathname = usePathname();
  const visible = blocks.filter((block) => block.key.startsWith(`custom:${pathname}:`));

  return visible.map((block, index) => (
    <Section key={block.key} tint={index % 2 === 0 ? "white" : "blush"}>
      <EditorialSection
        imageUrl={block.imageUrl}
        imageAlt={block.title}
        imageLabel="Foto konten"
        ratio="wide"
        layout={block.layout}
        index={index}
        eyebrow="Konten Pilihan"
        title={block.title}
        body={block.body}
      />
    </Section>
  ));
}
