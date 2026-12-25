import type { Metadata } from "next";
import Link from "next/link";
import {
  Container,
  Section,
  Heading,
  Eyebrow,
  Button,
  Breadcrumbs,
  StrongText,
} from "@/components/ui";
import {
  InfrastructureSubNav,
  InfrastructureCard,
} from "@/components/infrastructure";
import { HowGraniteIsMadeSection } from "@/components/infrastructure/ProcessSections";
import { FaqSection } from "@/components/sections";
import { infrastructureContent } from "@/content/infrastructure";
import { getAvailableInfrastructureSteps } from "@/content/process";
import { infrastructureFaqs } from "@/content/faqs";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata("infrastructure");

export default function InfrastructurePage() {
  const { header, sections, closingCta } = infrastructureContent;
  const suppliedProcessSteps = getAvailableInfrastructureSteps();

  return (
    <div className="flex-1">
      {/* 1. Page Header Band (Charcoal) */}
      <Section
        background="charcoal"
        spacing="default"
        className="border-b border-gold/20 hero-gradient-subtle"
      >
        <Container>
          <div className="max-w-3xl space-y-4">
            <Breadcrumbs path="/infrastructure" variant="onDark" className="mb-2" />

            <Eyebrow accent="gold" withLine>
              {header.eyebrow}
            </Eyebrow>
            <Heading variant="display" as="h1" className="text-ivory leading-tight">
              {header.title}
            </Heading>
            <p className="type-body text-ivory/80 text-lg sm:text-xl font-normal leading-relaxed">
              <StrongText text={header.intro} />
            </p>
            <p className="text-sm text-ivory/80 leading-relaxed">
              Learn about{" "}
              <Link href="/infrastructure/quality-inspection" className="link-inline-dark">
                Quality &amp; Inspection
              </Link>
              , read{" "}
              <Link href="/company" className="link-inline-dark">
                About Us
              </Link>
              , browse our{" "}
              <Link href="/collection" className="link-inline-dark">
                Granite Collection
              </Link>
              , view our{" "}
              <Link href="/granite-manufacturers-warangal" className="link-inline-dark">
                granite processing unit near Warangal
              </Link>
              , or{" "}
              <Link href="/get-quote" className="link-inline-dark">
                Request a Quote
              </Link>
              .
            </p>
          </div>
        </Container>
      </Section>

      {/* 1b. Client-Supplied Process Overview (omitted when zero complete steps exist) */}
      <HowGraniteIsMadeSection steps={suppliedProcessSteps} />

      {/* 2. In-Page Sub-Navigation (Sticky below main header) */}
      <InfrastructureSubNav sections={sections} />

      {/* 3. Three Infrastructure Sections on Ivory */}
      <div className="bg-ivory divide-y divide-stone/20">
        {sections.map((section, sIndex) => (
          <Section
            key={section.id}
            id={section.id}
            background="ivory"
            spacing="spacious"
            className="scroll-mt-28 sm:scroll-mt-32"
          >
            <Container>
              {/* Section Header with Heading and Intro */}
              <div className="max-w-3xl mb-10 sm:mb-14 space-y-3">
                <Eyebrow accent="gold" withLine>
                  {section.eyebrow}
                </Eyebrow>
                <Heading variant="section" as="h2" className="text-obsidian tracking-tight">
                  {section.heading}
                </Heading>
                <p className="type-body text-stone-grey-text text-base sm:text-lg leading-relaxed">
                  <StrongText text={section.intro} />
                </p>
              </div>

              {/* Photo Cards List */}
              <div className="space-y-8 sm:space-y-12">
                {section.cards.map((card, cIndex) => (
                  <InfrastructureCard
                    key={card.id}
                    card={card}
                    index={cIndex}
                    sectionLabel={section.navLabel}
                  />
                ))}
              </div>

              {/* Section Footer Link to Next Section or Quote */}
              {sIndex < sections.length - 1 ? (
                <div className="mt-12 pt-6 flex justify-end">
                  <a
                    href={`#${sections[sIndex + 1].id}`}
                    className="inline-flex items-center gap-2 text-xs font-sans font-semibold uppercase tracking-wider text-obsidian hover:text-gold transition-colors"
                  >
                    <span>Next: {sections[sIndex + 1].navLabel}</span>
                    <span aria-hidden="true">&darr;</span>
                  </a>
                </div>
              ) : null}
            </Container>
          </Section>
        ))}
      </div>

      {/* 3b. Facility & Processing Summary Table (Ivory) */}
      <Section background="ivory" spacing="default" className="border-t border-stone/20">
        <Container>
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="space-y-2 text-center">
              <Eyebrow accent="gold" withLine>
                Operational Summary
              </Eyebrow>
              <Heading variant="section" as="h2" className="text-obsidian">
                From Raw Block Yard to Finished Dispatch
              </Heading>
              <p className="type-body text-stone-grey-text text-base leading-relaxed max-w-2xl mx-auto">
                Each stage at our Elkathurthy Mandal facility in Hanamkonda, Telangana is equipped for dimensional accuracy, surface finish quality, and transit readiness.
              </p>
            </div>

            <div className="overflow-x-auto rounded-xs border border-stone/25 bg-ivory-surface">
              <table className="w-full text-left border-collapse text-sm">
                <caption className="px-4 py-2.5 text-left font-sans text-xs font-semibold uppercase tracking-wider text-stone-grey-text bg-ivory border-b border-stone/20">
                  Granite processing stages and equipment at the Elkathurthy facility
                </caption>
                <thead>
                  <tr className="border-b border-stone/25 bg-obsidian text-ivory">
                    <th scope="col" className="px-4 py-3 font-sans font-semibold">Stage</th>
                    <th scope="col" className="px-4 py-3 font-sans font-semibold">Equipment / Area</th>
                    <th scope="col" className="px-4 py-3 font-sans font-semibold">Role in Fabrication</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone/20 text-stone-grey-text">
                  <tr>
                    <th scope="row" className="px-4 py-3 font-semibold text-obsidian">Block Handling</th>
                    <td className="px-4 py-3">Open-air raw block yard &amp; overhead gantry crane</td>
                    <td className="px-4 py-3">Stages South Indian granite blocks before sawing</td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-4 py-3 font-semibold text-obsidian">Primary Sawing</th>
                    <td className="px-4 py-3">14-blade multi-cutter machine</td>
                    <td className="px-4 py-3">Slices raw blocks into calibrated 18 mm, 20 mm, 30 mm, or custom slabs</td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-4 py-3 font-semibold text-obsidian">Surface Finishing</th>
                    <td className="px-4 py-3">20-head continuous line polisher &amp; finishing bays</td>
                    <td className="px-4 py-3">Produces mirror polish, brushed Lapotra, and flame-torched Flaming surfaces</td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-4 py-3 font-semibold text-obsidian">Trimming &amp; QC</th>
                    <td className="px-4 py-3">Bridge edge cutters &amp; dedicated inspection area</td>
                    <td className="px-4 py-3">Trims project dimensions and checks gloss, edges, and diagonal accuracy</td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-4 py-3 font-semibold text-obsidian">Energy &amp; Dispatch</th>
                    <td className="px-4 py-3">Rooftop solar plant, wooden crating, and dispatch bay</td>
                    <td className="px-4 py-3">Supports unit operations and prepares crated stone for flatbed or container transit</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </Container>
      </Section>

      {/* 3c. Infrastructure FAQs */}
      <FaqSection faq={infrastructureFaqs} background="ivory" />

      {/* 4. Closing Call to Action Band (Charcoal) */}
      <Section
        background="charcoal"
        spacing="spacious"
        className="relative overflow-hidden hero-gradient-subtle border-t border-gold/20"
      >
        <Container>
          <div className="max-w-3xl mx-auto text-center space-y-6 sm:space-y-8">
            <Eyebrow accent="gold" withLine>
              {closingCta.eyebrow}
            </Eyebrow>
            <Heading
              variant="section"
              as="h2"
              className="text-ivory font-normal tracking-tight"
            >
              {closingCta.headline}
            </Heading>
            <p className="type-body text-ivory/80 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed">
              {closingCta.description}
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                href={closingCta.primaryCta.href}
                variant="primary"
                size="lg"
                className="w-full sm:w-auto px-8 py-4 text-sm font-semibold tracking-wider shadow-lg"
              >
                {closingCta.primaryCta.label}
              </Button>
              <Button
                href={closingCta.secondaryCta.href}
                variant="goldOutline"
                size="lg"
                className="w-full sm:w-auto px-8 py-4 text-sm font-medium tracking-wider"
              >
                {closingCta.secondaryCta.label}
              </Button>
            </div>
          </div>
        </Container>
      </Section>
    </div>
  );
}
