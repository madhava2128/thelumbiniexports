import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Container,
  Section,
  Heading,
  Eyebrow,
  Button,
  Divider,
  SiteImage,
  Breadcrumbs,
  StrongText,
} from "@/components/ui";
import {
  StoneGallery,
  StoneSpecTable,
  StoneQuotePanel,
  StoneQuoteNavButton,
} from "@/components/collection";
import { stones, getStoneBySlug } from "@/content/stones";
import { imageSlots } from "@/content/images";
import { getStoneFaqs } from "@/content/faqs";
import { FaqSection } from "@/components/sections";
import { buildMetadata } from "@/lib/metadata";
import { getRelatedPublishedPostsForStone } from "@/lib/blog";

interface StoneDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return stones.map((stone) => ({
    slug: stone.slug,
  }));
}

export async function generateMetadata({
  params,
}: StoneDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const stone = getStoneBySlug(slug);

  if (!stone) {
    notFound();
  }

  return buildMetadata(`collection/${stone.slug}`);
}

export default async function StoneDetailPage({ params }: StoneDetailPageProps) {
  const { slug } = await params;
  const stone = getStoneBySlug(slug);

  if (!stone) {
    notFound();
  }

  // Filter out current stone for "Other Stones" row
  const otherStones = stones.filter((s) => s.slug !== stone.slug);
  const relatedBlogPosts = getRelatedPublishedPostsForStone(stone.slug);
  const stoneHeading =
    stone.h1 ||
    (stone.category === "Finish"
      ? `${stone.name} Granite Finish`
      : `${stone.name} Granite`);
  const whereUsedHeading =
    stone.slug === "flaming"
      ? "Where flamed finish granite is used"
      : `Where ${stone.name} granite is used`;

  const buyerRows: { label: string; value: string }[] = [];
  if (stone.tradeDetails.thicknessesMm && stone.tradeDetails.thicknessesMm.length > 0) {
    buyerRows.push({
      label: "Slab thicknesses",
      value: stone.tradeDetails.thicknessesMm.map((mm) => `${mm} mm`).join(", "),
    });
  }
  if (stone.tradeDetails.finishes && stone.tradeDetails.finishes.length > 0) {
    buyerRows.push({
      label: "Available finishes",
      value: stone.tradeDetails.finishes.join(", "),
    });
  }
  if (stone.tradeDetails.slabSizes) {
    buyerRows.push({
      label: "Slab sizes",
      value: stone.tradeDetails.slabSizes,
    });
  }
  if (stone.tradeDetails.containerLoad20ft) {
    buyerRows.push({
      label: "20 ft container load",
      value: stone.tradeDetails.containerLoad20ft,
    });
  }
  if (stone.tradeDetails.containerLoad40ft) {
    buyerRows.push({
      label: "40 ft container load",
      value: stone.tradeDetails.containerLoad40ft,
    });
  }
  if (stone.tradeDetails.loadingPort) {
    buyerRows.push({
      label: "Loading port",
      value: stone.tradeDetails.loadingPort,
    });
  }
  if (stone.tradeDetails.incoterms) {
    buyerRows.push({
      label: "Delivery terms (Incoterms)",
      value: stone.tradeDetails.incoterms,
    });
  }
  const testReports = stone.tradeDetails.testReports ?? [];
  const galleryItems = [
    { key: stone.imageKeys.main, label: "Primary Slab" },
    { key: stone.imageKeys.texture, label: "Texture Detail" },
    { key: stone.imageKeys.slab, label: "Factory Batch" },
    { key: stone.imageKeys.application, label: "Application" },
  ].map((item) => ({
    ...item,
    photoAlt: imageSlots[item.key]?.alt || item.label,
  }));

  return (
    <div className="flex-1">
      {/* 1. Main Detail Section on Ivory Stone */}
      <Section background="ivory" spacing="default" className="pt-6 sm:pt-8 pb-16">
        <Container>
          <Breadcrumbs
            path={`/collection/${stone.slug}`}
            variant="onLight"
            className="mb-6 sm:mb-8"
          />

          {/* Core Content Grid: Gallery & Specs (Left) + Quote Panel (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Column: Title, Gallery, Full Description, Specs */}
            <article className="lg:col-span-7 space-y-8">
              {/* Stone Header */}
              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <span className="type-label text-sage text-xs font-semibold uppercase tracking-wider">
                    {stone.category}
                  </span>
                  <span className="text-stone-grey-text text-xs" aria-hidden="true">&bull;</span>
                  <span className="text-xs font-mono text-stone-grey-text uppercase">
                    Natural Granite
                  </span>
                </div>

                {/* Single H1 for the page */}
                <Heading variant="display" as="h1" className="text-obsidian leading-tight">
                  {stoneHeading}
                </Heading>

                <p className="type-body text-stone-grey-text text-base sm:text-lg">
                  {stone.shortDescription}
                </p>
              </div>

              {/* Image Gallery with Thumbnails in raw HTML */}
              <StoneGallery
                items={galleryItems}
                stoneName={stone.name}
              />

              {/* Full Description & General Uses */}
              <div className="space-y-4 pt-2">
                <Heading variant="product" as="h2" className="text-obsidian">
                  About {stone.name}
                </Heading>
                <div className="type-body text-stone-grey-text space-y-4 text-base sm:text-lg leading-relaxed">
                  <p>
                    <StrongText text={stone.longDescription} />
                  </p>
                  {stone.detailSections && stone.detailSections.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                      {stone.detailSections.map((sec) => (
                        <div
                          key={sec.heading}
                          className="rounded-xs border border-stone/20 bg-ivory-surface p-4 space-y-1.5"
                        >
                          <h3 className="font-serif text-base font-semibold text-obsidian">
                            {sec.heading}
                          </h3>
                          <p className="text-base text-stone-grey-text leading-relaxed">
                            {sec.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                  {stone.detailNote && (
                    <p className="text-sm sm:text-base text-stone-grey-text italic border-l-2 border-gold/60 pl-4">
                      {stone.detailNote}
                    </p>
                  )}
                  {stone.category === "Colour" ? (
                    <div className="space-y-1.5 text-sm sm:text-base text-stone-grey-text">
                      <p>
                        Finishes:{" "}
                        <Link href="/collection/lapotra" className="link-inline">
                          Lapotra Granite Finish
                        </Link>
                        ,{" "}
                        <Link href="/collection/flaming" className="link-inline">
                          Flaming Granite Finish
                        </Link>
                        .
                      </p>
                      {(stone.slug === "tan-brown" ||
                        stone.slug === "royal-blue" ||
                        stone.slug === "honey-blue") && (
                        <p>
                          Technical guide:{" "}
                          <Link
                            href="/blog/indian-granite-colours-finishes-applications"
                            className="link-inline"
                          >
                            Indian granite colours and finishes
                          </Link>
                          {stone.slug === "tan-brown" && (
                            <>
                              {" "}and{" "}
                              <Link
                                href="/blog/granite-slabs-or-tiles-difference"
                                className="link-inline"
                              >
                                granite slabs vs. granite tiles decision guide
                              </Link>
                            </>
                          )}
                          .
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm sm:text-base text-stone-grey-text">
                      {stone.slug === "flaming" ? (
                        <>
                          Compare with our{" "}
                          <Link href="/collection/lapotra" className="link-inline">
                            Lapotra anti-skid finish
                          </Link>{" "}
                          or{" "}
                        </>
                      ) : null}
                      <Link href="/collection" className="link-inline">
                        See our granite colours
                      </Link>
                      .
                    </p>
                  )}
                </div>
              </div>

              <Divider variant="solid" className="my-6 border-stone/20" />

              {/* Buyer Usage Overview (unique per stone) */}
              <div className="space-y-4">
                <Heading variant="product" as="h2" className="text-obsidian">
                  {whereUsedHeading}
                </Heading>
                <div className="type-body text-stone-grey-text space-y-3 text-base sm:text-lg leading-relaxed">
                  {stone.whereUsedCopy.map((sentence, idx) => (
                    <p key={idx}>{sentence}</p>
                  ))}
                </div>
              </div>

              <Divider variant="solid" className="my-6 border-stone/20" />

              {/* Trade Buyer Details Table (renders only populated tradeDetails fields) */}
              <div className="space-y-4">
                <Heading variant="product" as="h2" className="text-obsidian">
                  Details for buyers
                </Heading>
                {buyerRows.length >= 2 ? (
                  <div className="overflow-x-auto rounded-xs border border-stone/20 bg-ivory-surface shadow-xs">
                    <table className="w-full text-left border-collapse text-sm">
                      <caption className="sr-only">
                        {stone.name} trade details for buyers
                      </caption>
                      <thead className="border-b border-stone/20 bg-ivory text-xs font-mono uppercase tracking-wider text-stone-grey-text">
                        <tr>
                          <th scope="col" className="px-4 py-3 font-medium">
                            Detail
                          </th>
                          <th scope="col" className="px-4 py-3 font-medium">
                            Confirmed Specification
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone/15">
                        {buyerRows.map((row) => (
                          <tr key={row.label}>
                            <th
                              scope="row"
                              className="px-4 py-3 font-sans font-semibold text-obsidian whitespace-nowrap"
                            >
                              {row.label}
                            </th>
                            <td className="px-4 py-3 font-sans text-stone-grey-text">
                              {row.value}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : buyerRows.length === 1 ? (
                  <p className="type-body text-stone-grey-text text-base">
                    {buyerRows[0].label}: {buyerRows[0].value}.
                  </p>
                ) : null}

                {testReports.length > 0 && (
                  <ul className="space-y-2 pt-2">
                    {testReports.map((report) => (
                      <li key={report.pdf}>
                        <Link href={report.pdf} className="link-inline text-sm">
                          Download test report
                        </Link>
                        <span className="text-xs text-stone-grey-text ml-2">
                          ({report.title})
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {stone.slug === "royal-blue" && (
                <>
                  <Divider variant="solid" className="my-6 border-stone/20" />
                  <div className="space-y-4">
                    <Heading variant="product" as="h2" className="text-obsidian">
                      Royal Blue granite for countertops and slabs
                    </Heading>
                    <div className="type-body text-stone-grey-text space-y-3 text-base sm:text-lg leading-relaxed">
                      <p>
                        Commercial designers choose Royal Blue granite for counters, architectural feature walls, and heavy-traffic commercial floors that demand consistent dark colour depth.
                      </p>
                      <p>
                        The Lumbini Exports saws and finishes Royal Blue slabs at its Telangana facility for builders, distributors, and importers coordinating residential or commercial stone lots.
                      </p>
                    </div>
                  </div>
                </>
              )}

              <Divider variant="solid" className="my-6 border-stone/20" />

              {/* Technical Characteristics Table */}
              <div className="space-y-4">
                <Heading variant="product" as="h2" className="text-obsidian">
                  Technical Characteristics
                </Heading>
                <StoneSpecTable stone={stone} />
              </div>
            </article>

            {/* Right Column: Sticky Quote Configuration Panel */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
              <div data-quote-panel="true">
                <StoneQuotePanel
                  stone={{
                    slug: stone.slug,
                    name: stone.name,
                    category: stone.category,
                  }}
                />
              </div>

              {/* In-house Processing Highlights */}
              <div className="p-6 rounded-xs bg-ivory-surface border border-stone/20 shadow-xs space-y-3 text-sm text-stone-grey-text">
                <span className="type-label text-sage text-xs font-semibold block uppercase tracking-wider">
                  Processing &amp; Export Standard
                </span>
                <ul className="space-y-2 list-disc list-inside leading-relaxed">
                  <li>Block sawing in Elkathurthy</li>
                  <li>Project dimensional cutting</li>
                  <li>Export wooden crating</li>
                </ul>
                <ul className="pt-2 border-t border-stone/15 flex flex-wrap gap-x-4 gap-y-1 leading-relaxed">
                  <li>
                    <Link href="/infrastructure" className="link-inline">
                      Our Infrastructure
                    </Link>
                  </li>
                  <li>
                    <Link href="/infrastructure/quality-inspection" className="link-inline">
                      Quality &amp; Inspection
                    </Link>
                  </li>
                  <li>
                    <Link href="/granite-comparison" className="link-inline">
                      Granite Comparison
                    </Link>
                  </li>
                  <li>
                    <Link href="/get-quote" className="link-inline">
                      Request a Quote
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* 2. Optional Related Blog Articles (shown only when >= 1 published article references this stone) */}
      {relatedBlogPosts.length > 0 && (
        <Section background="ivory" spacing="default" className="border-t border-stone/20">
          <Container>
            <div className="max-w-4xl space-y-5">
              <div className="space-y-1">
                <Eyebrow accent="gold" withLine>
                  Technical Reading
                </Eyebrow>
                <Heading variant="section" as="h2" className="text-obsidian">
                  Related Articles on {stone.name}
                </Heading>
              </div>
              <ul className="space-y-3">
                {relatedBlogPosts.map((article) => (
                  <li
                    key={article.slug}
                    className="group blog-card relative p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <h3 className="font-serif text-xl font-semibold text-obsidian group-hover:text-gold-hover transition-colors">
                        {article.title}
                      </h3>
                      <p className="text-xs font-mono text-stone-grey-text">
                        {article.readingTimeMinutes} min read
                      </p>
                    </div>
                    <Link
                      href={`/blog/${article.slug}`}
                      className="text-xs font-sans font-semibold uppercase tracking-wider text-obsidian group-hover:text-gold-hover transition-colors inline-flex items-center gap-1.5 shrink-0 after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-gold rounded-xs"
                    >
                      <span>Read technical guide</span>
                      <span className="text-gold" aria-hidden="true">&rarr;</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </Container>
        </Section>
      )}

      {/* 2. "Other Stones" in Our Collection */}
      <Section background="ivory" spacing="default" className="border-t border-stone/20 bg-ivory/50">
        <Container>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <Eyebrow accent="gold" withLine>
                More Varieties
              </Eyebrow>
              <Heading variant="section" as="h2" className="text-obsidian mt-1">
                Other Granite Varieties
              </Heading>
            </div>
            <Link
              href="/collection"
              className="text-xs font-sans font-semibold uppercase tracking-wider text-obsidian hover:text-gold transition-colors inline-flex items-center gap-1.5"
            >
              <span>View Granite Collection</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl">
            {otherStones.map((item) => {
              const itemLinkLabel =
                item.category === "Finish"
                  ? `View ${item.name} Granite Finish details`
                  : `View ${item.name} Granite details`;

              return (
                <article key={item.slug} className="group other-stone-card">
                  <div>
                    <div className="overflow-hidden bg-obsidian aspect-[3/2]">
                      <SiteImage
                        imageKey={item.imageKeys.main}
                        alt={imageSlots[item.imageKeys.main].alt}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="stone-card-img"
                      />
                    </div>
                    <div className="p-5 space-y-2">
                      <span className="type-label text-xs text-sage font-semibold uppercase">
                        {item.category}
                      </span>
                      <h3 className="font-sans font-semibold text-obsidian group-hover:text-gold-hover transition-colors text-base line-clamp-1">
                        {item.name}
                      </h3>
                      <p className="type-body text-stone-grey-text text-base line-clamp-2">
                        Uses: {item.typicalUses.slice(0, 2).join(", ")}.
                      </p>
                    </div>
                  </div>

                  <div className="other-stone-footer">
                    <Link href={`/collection/${item.slug}`} className="other-stone-link">
                      {itemLinkLabel}
                    </Link>
                    <span className="transform group-hover:translate-x-1 transition-transform duration-200 text-gold shrink-0" aria-hidden="true">
                      &rarr;
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </Section>

      {/* 2b. Stone-Specific FAQs */}
      <FaqSection faq={getStoneFaqs(stone)} background="ivory" />

      {/* 3. Closing CTA Band */}
      <Section
        background="charcoal"
        spacing="spacious"
        className="relative overflow-hidden hero-gradient-subtle"
      >
        <Container>
          <div className="max-w-3xl mx-auto text-center space-y-6 sm:space-y-8">
            <Eyebrow accent="gold" withLine>
              Direct Export Inquiry
            </Eyebrow>
            <Heading
              variant="section"
              as="h2"
              className="text-ivory font-normal tracking-tight"
            >
              Ready to Discuss Specifications for {stone.name}?
            </Heading>
            <p className="type-body text-ivory/80 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed">
              {stone.closingCtaCopy}
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
              <StoneQuoteNavButton
                stoneSlug={stone.slug}
                stoneName={stone.name}
                className="w-full sm:w-auto px-8 py-4 text-sm font-semibold tracking-wider shadow-lg"
              />
              <Button href="/collection" variant="goldOutline" size="lg" className="w-full sm:w-auto px-8 py-4">
                Browse Granite Collection
              </Button>
            </div>
          </div>
        </Container>
      </Section>
    </div>
  );
}
