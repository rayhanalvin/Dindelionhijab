import type { Metadata } from "next";
import { Section, SectionHeading } from "@/components/ui/section";
import { EditorialSection } from "@/components/ui/editorial-section";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { loadContent, loadContentBlocks } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description:
    "Brand story, visi, misi, values, perjalanan, dan komitmen kualitas Dindelion Hijab.",
};

export default async function TentangKamiPage() {
  const [content, blocks] = await Promise.all([loadContent(), loadContentBlocks()]);
  const mission = (content.mission ?? "").split("|").filter(Boolean);
  const values = parsePairs(content.values, 4);
  const journey = parseTriples(content.journey);
  const customAboutBlocks = Object.values(blocks).filter((block) => block.key.startsWith("custom:tentang-kami:"));

  return (
    <>
      <div className="wrap pt-8">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Tentang Kami" }]} />
      </div>

      <Section tint="cream">
        <EditorialSection
          imageUrl={blocks.brandStory?.imageUrl ?? ""}
          imageAlt="Foto brand Dindelion Hijab"
          imageLabel="Foto brand"
          ratio="wide"
          layout={blocks.brandStory?.layout ?? "image-right"}
          index={0}
          eyebrow="Brand Story"
          title="Dindelion Hijab"
          body={content.brandStory ?? ""}
        />
      </Section>

      {customAboutBlocks.map((block, index) => (
        <Section key={block.key} tint={index % 2 === 0 ? "white" : "blush"}>
          <EditorialSection
            imageUrl={block.imageUrl}
            imageAlt={block.title}
            imageLabel="Foto konten"
            ratio="wide"
            layout={block.layout}
            index={index}
            eyebrow="Tentang Kami"
            title={block.title}
            body={block.body}
          />
        </Section>
      ))}

      <Section tint="white">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="card p-8">
            <h2 className="text-2xl">Visi</h2>
            <p className="measure mt-3 text-sm text-cocoa-600">{content.vision ?? ""}</p>
          </div>
          <div className="card p-8">
            <h2 className="text-2xl">Misi</h2>
            <ul className="mt-3 space-y-2 text-sm text-cocoa-600">
              {mission.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section tint="blush">
        <SectionHeading eyebrow="Values" title="Nilai yang Kami Jaga" />
        <div className="grid gap-6 md:grid-cols-3">
          {values.map((value) => (
            <div key={value.title} className="card p-6">
              <h3 className="text-lg">{value.title}</h3>
              <p className="mt-2 text-sm text-cocoa-600">{value.body}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section tint="cream">
        <SectionHeading eyebrow="Perjalanan" title="Perjalanan Brand" />
        <ol className="grid gap-6 md:grid-cols-3">
          {journey.map((step) => (
            <li key={step.year} className="card p-6">
              <span className="font-heading text-3xl text-plum-600">{step.year}</span>
              <h3 className="mt-2 text-lg">{step.title}</h3>
              <p className="mt-1 text-sm text-cocoa-600">{step.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section tint="white">
        <SectionHeading eyebrow="Komitmen" title="Komitmen Kualitas" />
        <p className="measure text-sm leading-relaxed text-cocoa-600">{content.quality ?? ""}</p>
      </Section>
    </>
  );
}

function parsePairs(raw: string | undefined, expected: number) {
  if (!raw) return [];
  return raw
    .split("||")
    .map((entry) => {
      const [title, body] = entry.split("|");
      return { title: title?.trim() ?? "", body: body?.trim() ?? "" };
    })
    .filter((item) => item.title)
    .slice(0, expected);
}

function parseTriples(raw: string | undefined) {
  if (!raw) return [];
  return raw
    .split("||")
    .map((entry) => {
      const [year, title, body] = entry.split("|");
      return { year: year?.trim() ?? "", title: title?.trim() ?? "", body: body?.trim() ?? "" };
    })
    .filter((item) => item.year);
}
