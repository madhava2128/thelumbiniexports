import type { Metadata } from "next";
import Link from "next/link";
import {
  Container,
  Section,
  Heading,
  Eyebrow,
  Button,
  SiteImage,
  Breadcrumbs,
  StrongText,
} from "@/components/ui";
import { warangalManufacturersContent } from "@/content/landing-pages";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata("granite-manufacturers-warangal");

export default function GraniteManufacturersWarangalPage() {
  const {
    eyebrow,
    h1,
    intro,
    unitHeading,
    unitParagraphs,
    finishesHeading,
    finishesIntro,
    finishes,
    solarHeading,
    solarParagraph,
    solarImage,
    unitImage,
  } = warangalManufacturersContent;

  return (
    <div className="flex-1">
      {/* 1. Charcoal Header Band */}
      <Section
        background="charcoal"
        spacing="default"
        className="border-b border-gold/20 hero-gradient-subtle"
      >
        <Container>
          <div className="max-w-3xl space-y-4">
            <Breadcrumbs
              path="/granite-manufacturers-warangal"
              variant="onDark"
              className="mb-2"
            />

            <Eyebrow accent="gold" withLine>
              {eyebrow}
            </Eyebrow>
            <Heading variant="display" as="h1" className="text-ivory leading-tight">
              {h1}
            </Heading>
            <p className="type-body text-ivory/80 text-lg sm:text-xl font-normal leading-relaxed">
              <StrongText text={intro} />
            </p>
          </div>
        </Container>
      </Section>

      {/* 2. Cutting & Polishing Unit (Ivory) */}
      <Section background="ivory" spacing="spacious" className="border-b border-stone/20">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-5">
              <Eyebrow accent="gold" withLine>
                Processing Operations
              </Eyebrow>
              <Heading variant="section" as="h2" className="text-obsidian">
                {unitHeading}
              </Heading>
              <div className="space-y-4 type-body text-stone-grey-text text-base sm:text-lg leading-relaxed">
                {unitParagraphs.map((para, idx) => (
                  <p key={idx}>
                    <StrongText text={para} />
                  </p>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link href="/infrastructure" className="link-inline">
                  Explore Cutting Infrastructure
                </Link>
                <Link href="/collection" className="link-inline">
                  View Granite Varieties
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <figure className="space-y-2 rounded-xs border border-stone/20 bg-ivory-surface p-3 shadow-xs">
                <div className="overflow-hidden rounded-xs bg-obsidian aspect-[16/9]">
                  <SiteImage
                    imageKey={unitImage.key}
                    alt={unitImage.alt}
                    sizes="(max-width: 1024px) 100vw, 600px"
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="text-xs text-stone-grey-text leading-snug">
                  {unitImage.caption}
                </figcaption>
              </figure>
            </div>
          </div>
        </Container>
      </Section>

      {/* 3. Lapotra & Flamed Finishes (Ivory) */}
      <Section background="ivory" spacing="default" className="border-b border-stone/20">
        <Container>
          <div className="max-w-3xl space-y-3 mb-10">
            <Eyebrow accent="gold" withLine>
              Surface Finishes
            </Eyebrow>
            <Heading variant="section" as="h2" className="text-obsidian">
              {finishesHeading}
            </Heading>
            <p className="type-body text-stone-grey-text text-base sm:text-lg leading-relaxed">
              <StrongText text={finishesIntro} />
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {finishes.map((finish) => (
              <article
                key={finish.slug}
                className="rounded-xs border border-stone/20 bg-ivory-surface overflow-hidden shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="overflow-hidden bg-obsidian aspect-[3/2]">
                    <SiteImage
                      imageKey={finish.imageKey}
                      alt={finish.imageAlt}
                      sizes="(max-width: 768px) 100vw, 560px"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 space-y-3">
                    <Heading variant="product" as="h3" className="text-obsidian">
                      {finish.title}
                    </Heading>
                    <p className="text-sm sm:text-base text-stone-grey-text leading-relaxed">
                      {finish.summary}
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6 pt-3 border-t border-stone/15">
                  <Link href={`/collection/${finish.slug}`} className="link-inline text-sm">
                    {finish.anchorLabel}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </Section>

      {/* 4. Rooftop Solar & Factory Quote CTA (Ivory) */}
      <Section background="ivory" spacing="spacious">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5">
              <figure className="space-y-2 rounded-xs border border-stone/20 bg-ivory-surface p-3 shadow-xs">
                <div className="overflow-hidden rounded-xs bg-obsidian aspect-[4/3]">
                  <SiteImage
                    imageKey={solarImage.key}
                    alt={solarImage.alt}
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="text-xs text-stone-grey-text leading-snug">
                  {solarImage.caption}
                </figcaption>
              </figure>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <Eyebrow accent="gold" withLine>
                Facility Operations
              </Eyebrow>
              <Heading variant="section" as="h2" className="text-obsidian">
                {solarHeading}
              </Heading>
              <p className="type-body text-stone-grey-text text-base sm:text-lg leading-relaxed">
                {solarParagraph}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Button href="/get-quote" variant="primary" size="lg">
                  Request a factory quote
                </Button>
                <Link href="/company" className="link-inline">
                  Read Company Profile
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </div>
  );
}
