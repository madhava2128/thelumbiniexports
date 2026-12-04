import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section, Heading, Eyebrow, Button, Breadcrumbs } from "@/components/ui";
import { FaqSection } from "@/components/sections";
import { CollectionCatalog, type CollectionCategoryFilter } from "@/components/collection";
import { collectionFaqs } from "@/content/faqs";
import { stones } from "@/content/stones";
import { JsonLd, getCollectionJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata("collection");

interface CollectionPageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function CollectionPage({ searchParams }: CollectionPageProps) {
  const { category } = await searchParams;

  const currentTab = category ? category.toLowerCase().trim() : "all";

  let initialCategory: CollectionCategoryFilter = "all";
  if (currentTab === "colour" || currentTab === "colours") {
    initialCategory = "colour";
  } else if (currentTab === "finish" || currentTab === "finishes") {
    initialCategory = "finish";
  }

  const colourStones = stones.filter((s) => s.category === "Colour");
  const finishStones = stones.filter((s) => s.category === "Finish");

  return (
    <div className="flex-1">
      {/* Structured Data: ItemList */}
      <JsonLd data={getCollectionJsonLd(stones)} />

      {/* 1. Page Header Band (Charcoal) */}
      <Section
        background="charcoal"
        spacing="default"
        className="border-b border-gold/20 hero-gradient-subtle"
      >
        <Container>
          <div className="max-w-3xl space-y-4">
            <Breadcrumbs path="/collection" variant="onDark" className="mb-2" />

            <Eyebrow accent="gold" withLine>
              Granite Catalog
            </Eyebrow>
            <Heading variant="display" as="h1" className="text-ivory">
              Our Granite Collection
            </Heading>
            <p className="type-body text-ivory/80 text-lg sm:text-xl font-normal leading-relaxed">
              Browse natural South Indian granite varieties supplied by The Lumbini Exports in Hanamkonda, Telangana, precision cut and polished to project specifications.
            </p>
          </div>
        </Container>
      </Section>

      {/* 2. Stone Catalog & Filter Tabs (Ivory) */}
      <Section background="ivory" spacing="spacious" className="border-b border-stone/20">
        <Container>
          {/* Introductory paragraph explaining Colour vs Finish stones */}
          <div className="max-w-3xl mx-auto mb-10 text-center space-y-3">
            <h2 className="font-serif text-2xl sm:text-3xl text-obsidian font-normal">
              Granite Colours &amp; Finishes
            </h2>
            <p className="type-body text-stone-grey-text text-base sm:text-lg leading-relaxed">
              The Lumbini Exports organizes its granite range into natural <strong className="text-obsidian font-semibold">Colour</strong> selections and specialized architectural <strong className="text-obsidian font-semibold">Finishes</strong> processed in Hanamkonda, Telangana. Colour stones highlight natural mineral crystals from South Indian geological formations, while Lapotra (mechanical brushing) and Flaming (high-temperature flame torching) provide high-traction, slip-resistant surfaces where grip matters.{" "}
              Our natural colours include{" "}
              {colourStones.map((stone, idx) => (
                <span key={stone.slug}>
                  <Link
                    href={`/collection/${stone.slug}`}
                    className="text-obsidian font-medium underline decoration-gold/60 underline-offset-4 hover:text-gold-hover transition-colors"
                  >
                    {stone.name}
                  </Link>
                  {idx < colourStones.length - 2
                    ? ", "
                    : idx === colourStones.length - 2
                    ? ", and "
                    : ""}
                </span>
              ))}
              , alongside our{" "}
              {finishStones.map((stone, idx) => (
                <span key={stone.slug}>
                  <Link
                    href={`/collection/${stone.slug}`}
                    className="text-obsidian font-medium underline decoration-gold/60 underline-offset-4 hover:text-gold-hover transition-colors"
                  >
                    {stone.name}
                  </Link>
                  {idx < finishStones.length - 1 ? " and " : ""}
                </span>
              ))}{" "}
              finishes.
            </p>
          </div>

          <CollectionCatalog stones={stones} initialCategory={initialCategory} />
        </Container>
      </Section>

      {/* 2b. Surface Finish Comparison & Buyer Sourcing Notes (Ivory) */}
      <Section background="ivory" spacing="default" className="border-b border-stone/20">
        <Container>
          <div className="max-w-4xl mx-auto space-y-10">
            <div className="space-y-3 text-center">
              <Eyebrow accent="gold" withLine>
                Finish Selection Guide
              </Eyebrow>
              <Heading variant="section" as="h2" className="text-obsidian">
                Polished, Lapotra, and Flaming Finishes Compared
              </Heading>
              <p className="type-body text-stone-grey-text text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
                Each granite colour in our range can be supplied in calibrated interior polish or textured anti-skid finishes processed at our Elkathurthy, Hanamkonda unit. See full side-by-side formats and stone breakdowns on{" "}
                <Link
                  href="/granite-comparison"
                  className="text-obsidian font-medium underline decoration-gold/60 underline-offset-4 hover:text-gold-hover transition-colors"
                >
                  Granite Comparison
                </Link>
                .
              </p>
            </div>

            <div className="overflow-x-auto rounded-xs border border-stone/25 bg-ivory-surface">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-stone/25 bg-obsidian text-ivory">
                    <th scope="col" className="px-4 py-3 font-sans font-semibold">Finish</th>
                    <th scope="col" className="px-4 py-3 font-sans font-semibold">Processing Method</th>
                    <th scope="col" className="px-4 py-3 font-sans font-semibold">Surface Feel</th>
                    <th scope="col" className="px-4 py-3 font-sans font-semibold">Typical Applications</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone/20 text-stone-grey-text">
                  <tr>
                    <th scope="row" className="px-4 py-3.5 font-semibold text-obsidian">Polished</th>
                    <td className="px-4 py-3.5">20-head continuous line polishing with progressive abrasives</td>
                    <td className="px-4 py-3.5">Smooth, mirror-gloss sheen highlighting crystal depth</td>
                    <td className="px-4 py-3.5">Kitchen worktops, interior lobby flooring, wall cladding</td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-4 py-3.5 font-semibold text-obsidian">
                      <Link href="/collection/lapotra" className="underline decoration-gold/60 underline-offset-4 hover:text-gold-hover">
                        Lapotra
                      </Link>
                    </th>
                    <td className="px-4 py-3.5">Mechanical abrasive brushing for structured texture</td>
                    <td className="px-4 py-3.5">Satin-matte anti-skid surface with balanced grip</td>
                    <td className="px-4 py-3.5">Pool surrounds, wet areas, driveways, exterior steps</td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-4 py-3.5 font-semibold text-obsidian">
                      <Link href="/collection/flaming" className="underline decoration-gold/60 underline-offset-4 hover:text-gold-hover">
                        Flaming
                      </Link>
                    </th>
                    <td className="px-4 py-3.5">High-temperature flame torching of the upper granite face</td>
                    <td className="px-4 py-3.5">Rough, high-traction crystalline texture</td>
                    <td className="px-4 py-3.5">Outdoor plazas, walkways, ramps, exterior staircases</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </Container>
      </Section>

      {/* 2c. Collection FAQs */}
      <FaqSection faq={collectionFaqs} background="ivory" />

      {/* 3. Closing Call to Action Band (Charcoal) */}
      <Section
        background="charcoal"
        spacing="spacious"
        className="relative overflow-hidden hero-gradient-subtle"
      >
        <Container>
          <div className="max-w-3xl mx-auto text-center space-y-6 sm:space-y-8">
            <Eyebrow accent="gold" withLine>
              Custom Inquiries
            </Eyebrow>
            <Heading
              variant="section"
              as="h2"
              className="text-ivory font-normal tracking-tight"
            >
              Looking for Custom Dimensions or Bulk Slabs?
            </Heading>
            <p className="type-body text-ivory/80 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed">
              The Lumbini Exports cuts, calibrates, and polishes natural granite to architectural drawings in Hanamkonda, Telangana. Submit your cutting list for direct pricing.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button href="/get-quote" variant="primary" size="lg" className="w-full sm:w-auto px-8 py-4">
                Request a Quote
              </Button>
              <Button href="/infrastructure" variant="goldOutline" size="lg" className="w-full sm:w-auto px-8 py-4">
                Infrastructure
              </Button>
            </div>
          </div>
        </Container>
      </Section>
    </div>
  );
}
