import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section, Heading, Eyebrow, Button, Breadcrumbs } from "@/components/ui";
import { CollectionCatalog, type CollectionCategoryFilter } from "@/components/collection";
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
