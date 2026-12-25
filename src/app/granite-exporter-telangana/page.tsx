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
import { telanganaExporterContent } from "@/content/landing-pages";
import { stones } from "@/content/stones";
import { siteConfig } from "@/content/site";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata("granite-exporter-telangana");

export default function GraniteExporterTelanganaPage() {
  const {
    eyebrow,
    h1,
    intro,
    overviewHeading,
    overviewParagraphs,
    unitAddressLabel,
    unitAddressFull,
    packingHeading,
    packingParagraph,
    formatsLine,
    varietiesHeading,
    varietiesIntro,
    quoteChecklistHeading,
    quoteChecklistIntro,
    quoteChecklistItems,
    enquiryHeading,
    enquiryIntro,
    enquirySteps,
    faqsHeading,
    faqs,
    contactHeading,
    imageKeys,
  } = telanganaExporterContent;

  const colourStones = stones.filter((s) => s.category === "Colour");
  const finishStones = stones.filter((s) => s.category === "Finish");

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
              path="/granite-exporter-telangana"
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

      {/* 2. Export Unit & Dispatch Overview (Ivory) */}
      <Section background="ivory" spacing="spacious" className="border-b border-stone/20">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-6 space-y-5">
              <Eyebrow accent="gold" withLine>
                Telangana Facility
              </Eyebrow>
              <Heading variant="section" as="h2" className="text-obsidian">
                {overviewHeading}
              </Heading>
              <div className="space-y-4 type-body text-stone-grey-text text-base sm:text-lg leading-relaxed">
                {overviewParagraphs.map((para, idx) => (
                  <p key={idx}>
                    <StrongText text={para} />
                  </p>
                ))}
                <p>
                  In addition to ocean container dispatch, slabs processed at our Hanamkonda plant reach contractors and dealers {siteConfig.supplyArea}.
                </p>
              </div>

              <div className="rounded-xs border border-stone/20 bg-ivory-surface p-5 space-y-2">
                <span className="text-xs font-sans font-semibold uppercase tracking-wider text-sage block">
                  {packingHeading}
                </span>
                <p className="text-base text-obsidian leading-relaxed">
                  {packingParagraph}
                </p>
              </div>

              <div className="rounded-xs border border-stone/20 bg-ivory-surface p-5 space-y-1.5">
                <span className="text-xs font-sans font-semibold uppercase tracking-wider text-sage block">
                  {unitAddressLabel}
                </span>
                <p className="text-base text-obsidian leading-relaxed">
                  {unitAddressFull}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link href="/company" className="link-inline">
                  Explore Company Profile
                </Link>
                <Link href="/collection" className="link-inline">
                  View Full Granite Catalogue
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <figure className="space-y-2 rounded-xs border border-stone/20 bg-ivory-surface p-3 shadow-xs">
                <div className="overflow-hidden rounded-xs bg-obsidian aspect-[3/2]">
                  <SiteImage
                    imageKey={imageKeys.dispatch.key}
                    alt={imageKeys.dispatch.alt}
                    sizes="(max-width: 640px) 100vw, 320px"
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="text-xs text-stone-grey-text leading-snug">
                  {imageKeys.dispatch.caption}
                </figcaption>
              </figure>

              <figure className="space-y-2 rounded-xs border border-stone/20 bg-ivory-surface p-3 shadow-xs">
                <div className="overflow-hidden rounded-xs bg-obsidian aspect-[3/2]">
                  <SiteImage
                    imageKey={imageKeys.packaging.key}
                    alt={imageKeys.packaging.alt}
                    sizes="(max-width: 640px) 100vw, 320px"
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="text-xs text-stone-grey-text leading-snug">
                  {imageKeys.packaging.caption}
                </figcaption>
              </figure>
            </div>
          </div>
        </Container>
      </Section>

      {/* 3. Seven Export Varieties (Ivory Surface) */}
      <Section background="ivory" spacing="default" className="border-b border-stone/20">
        <Container>
          <div className="max-w-3xl space-y-3 mb-8">
            <Eyebrow accent="gold" withLine>
              Range Supplied
            </Eyebrow>
            <Heading variant="section" as="h2" className="text-obsidian">
              {varietiesHeading}
            </Heading>
            <p className="type-body text-stone-grey-text text-base sm:text-lg leading-relaxed">
              <StrongText text={varietiesIntro} />
            </p>
            <p className="type-body text-stone-grey-text text-base leading-relaxed">
              {formatsLine}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="rounded-xs border border-stone/20 bg-ivory-surface p-6 space-y-4 shadow-xs">
              <Heading variant="product" as="h3" className="text-obsidian border-b border-stone/15 pb-2">
                Granite Colours (5 Varieties)
              </Heading>
              <ul className="space-y-3 text-base">
                {colourStones.map((stone) => (
                  <li key={stone.slug} className="flex flex-wrap items-baseline justify-between gap-2">
                    <Link href={`/collection/${stone.slug}`} className="link-inline">
                      {stone.name} Granite Export Guide
                    </Link>
                    <span className="text-base text-stone-grey-text">
                      {stone.specifications.availableForms}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xs border border-stone/20 bg-ivory-surface p-6 space-y-4 shadow-xs">
              <Heading variant="product" as="h3" className="text-obsidian border-b border-stone/15 pb-2">
                Granite Finishes (2 Options)
              </Heading>
              <ul className="space-y-3 text-base">
                {finishStones.map((stone) => (
                  <li key={stone.slug} className="flex flex-wrap items-baseline justify-between gap-2">
                    <Link href={`/collection/${stone.slug}`} className="link-inline">
                      {stone.name} Finish Specifications
                    </Link>
                    <span className="text-base text-stone-grey-text">
                      {stone.specifications.surfaceFinish}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </Section>

      {/* 4. Real Quote Form Steps & Verified Contacts (Ivory) */}
      <Section background="ivory" spacing="spacious" className="border-b border-stone/20">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-3">
                <Eyebrow accent="gold" withLine>
                  Export RFQ Process
                </Eyebrow>
                <Heading variant="section" as="h2" className="text-obsidian">
                  {enquiryHeading}
                </Heading>
                <p className="type-body text-stone-grey-text text-base sm:text-lg leading-relaxed">
                  {enquiryIntro}
                </p>
              </div>

              <div className="rounded-xs border border-stone/20 bg-ivory-surface p-5 shadow-xs space-y-2.5">
                <h3 className="font-sans text-base font-semibold text-obsidian">
                  {quoteChecklistHeading}
                </h3>
                <p className="text-base text-stone-grey-text leading-relaxed">
                  {quoteChecklistIntro}
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-base text-stone-grey-text">
                  {quoteChecklistItems.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className="text-base text-stone-grey-text pt-1">
                  Read our walkthrough on{" "}
                  <Link href="/blog/how-to-request-a-granite-quote" className="link-inline">
                    how to request a granite quote
                  </Link>{" "}
                  before opening the form.
                </p>
              </div>

              <ol className="space-y-4">
                {enquirySteps.map((step) => (
                  <li
                    key={step.stepNumber}
                    className="rounded-xs border border-stone/20 bg-ivory-surface p-5 shadow-xs space-y-1.5"
                  >
                    <span className="text-xs font-mono text-sage font-semibold uppercase tracking-wider block">
                      Step {step.stepNumber}
                    </span>
                    <Heading variant="product" as="h3" className="text-obsidian">
                      {step.title}
                    </Heading>
                    <p className="text-base text-stone-grey-text leading-relaxed">
                      {step.detail}
                    </p>
                  </li>
                ))}
              </ol>

              <div className="pt-2">
                <Button href="/get-quote" variant="primary" size="lg">
                  Request an export quote
                </Button>
              </div>
            </div>

            <aside className="lg:col-span-5 rounded-xs border border-stone/25 border-t-[3px] border-t-gold bg-ivory-surface p-6 sm:p-8 shadow-xs space-y-4">
              <Heading variant="product" as="h2" className="text-obsidian border-b border-stone/15 pb-3">
                {contactHeading}
              </Heading>
              <dl className="space-y-3 text-base text-obsidian">
                {siteConfig.contactPerson && (
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-stone-grey-text">
                      Export Contact
                    </dt>
                    <dd className="font-semibold">{siteConfig.contactPerson}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-xs uppercase tracking-wider text-stone-grey-text">
                    Email
                  </dt>
                  <dd>
                    <a href={`mailto:${siteConfig.email}`} className="link-inline">
                      {siteConfig.email}
                    </a>
                  </dd>
                </div>
                {siteConfig.phone && (
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-stone-grey-text">
                      Phone Numbers
                    </dt>
                    <dd className="font-mono">
                      {siteConfig.phone}
                      {siteConfig.secondaryPhone ? ` / ${siteConfig.secondaryPhone}` : ""}
                    </dd>
                  </div>
                )}
                {siteConfig.gstNumber && (
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-stone-grey-text">
                      GSTIN
                    </dt>
                    <dd className="font-mono">{siteConfig.gstNumber}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-xs uppercase tracking-wider text-stone-grey-text">
                    Registered Office
                  </dt>
                  <dd className="text-stone-grey-text text-sm sm:text-base">
                    {siteConfig.addresses.registeredOffice.fullAddress}
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </Container>
      </Section>

      {/* 5. Visible Frequently Asked Questions (Ivory; no FAQPage schema) */}
      <Section background="ivory" spacing="default">
        <Container>
          <div className="max-w-4xl space-y-6">
            <div className="space-y-2">
              <Eyebrow accent="gold" withLine>
                Export Questions
              </Eyebrow>
              <Heading variant="section" as="h2" className="text-obsidian">
                {faqsHeading}
              </Heading>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {faqs.map((item) => (
                <article
                  key={item.question}
                  className="p-6 rounded-xs border border-stone/20 bg-ivory-surface shadow-xs space-y-2"
                >
                  <h3 className="font-sans text-base font-semibold text-obsidian leading-snug">
                    {item.question}
                  </h3>
                  <p className="text-base text-stone-grey-text leading-relaxed">
                    {item.answer}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </Container>
      </Section>
    </div>
  );
}
