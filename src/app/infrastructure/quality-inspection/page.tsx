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
import { FaqSection } from "@/components/sections";
import { qualityInspectionFaqs } from "@/content/faqs";
import { qualityInspectionContent } from "@/content/infrastructure";
import {
  getQualityInspectionProcessStep,
  getPublicTestReports,
} from "@/content/process";
import { QualityInspectionProcessSection } from "@/components/infrastructure/ProcessSections";
import { imageSlots } from "@/content/images";
import { siteConfig } from "@/content/site";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata(
  "infrastructure/quality-inspection"
);

export default function QualityInspectionPage() {
  const qualityStep = getQualityInspectionProcessStep();
  const testReports = getPublicTestReports();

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
            <Breadcrumbs
              path="/infrastructure/quality-inspection"
              variant="onDark"
              className="mb-2"
            />

            <Eyebrow accent="gold" withLine>
              Processing &amp; Verification
            </Eyebrow>
            <Heading variant="display" as="h1" className="text-ivory leading-tight">
              Quality &amp; Inspection: Slab Calibration &amp; Dispatch
            </Heading>
            <p className="type-body text-ivory/80 text-lg sm:text-xl font-normal leading-relaxed">
              <StrongText text={qualityInspectionContent.headerIntro} />
            </p>
            <p className="text-sm text-ivory/80 leading-relaxed">
              Review equipment on{" "}
              <Link href="/infrastructure" className="link-inline-dark">
                processing &amp; machinery lines
              </Link>
              , explore{" "}
              <Link href="/granite-comparison" className="link-inline-dark">
                Granite Comparison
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

      {/* 1b. Client-Supplied Inspection Process & Reports (omitted when none supplied) */}
      <QualityInspectionProcessSection step={qualityStep} reports={testReports} />

      {/* 2. Four-Stage Inspection Workflow (Ivory) */}
      <Section background="ivory" spacing="spacious" className="border-b border-stone/20">
        <Container>
          <div className="max-w-5xl mx-auto space-y-10">
            <div className="space-y-3">
              <Eyebrow accent="gold" withLine>
                Factory Floor Workflow
              </Eyebrow>
              <Heading variant="section" as="h2" className="text-obsidian">
                Four Stages From Raw Block Yard to Crated Dispatch
              </Heading>
              <p className="type-body text-stone-grey-text text-base sm:text-lg leading-relaxed max-w-3xl">
                <StrongText text={qualityInspectionContent.workflowIntro} />
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <article className="rounded-xs border border-stone/25 bg-ivory-surface overflow-hidden shadow-xs">
                <SiteImage
                  imageKey="infra_raw_yard"
                  alt={imageSlots.infra_raw_yard.alt}
                  className="w-full aspect-[3/2] object-cover"
                />
                <div className="p-6 space-y-2.5">
                  <span className="text-xs font-mono font-semibold uppercase tracking-wider text-sage">
                    Stage 01
                  </span>
                  <h3 className="font-serif text-xl text-obsidian font-normal">
                    Raw Block Yard &amp; Gantry Staging
                  </h3>
                  <p className="text-sm text-stone-grey-text leading-relaxed">
                    South Indian granite blocks are received into our open-air storage yard and positioned for sawing via an overhead gantry crane.
                  </p>
                </div>
              </article>

              <article className="rounded-xs border border-stone/25 bg-ivory-surface overflow-hidden shadow-xs">
                <SiteImage
                  imageKey="infra_multi_cutter"
                  alt={imageSlots.infra_multi_cutter.alt}
                  className="w-full aspect-[3/2] object-cover"
                />
                <div className="p-6 space-y-2.5">
                  <span className="text-xs font-mono font-semibold uppercase tracking-wider text-sage">
                    Stage 02
                  </span>
                  <h3 className="font-serif text-xl text-obsidian font-normal">
                    14-Blade Multi-Cutter Calibration
                  </h3>
                  <p className="text-sm text-stone-grey-text leading-relaxed">
                    Blocks are sliced into calibrated 18 mm, 20 mm, 30 mm, or custom thicknesses inside covered bays, followed by 20-head line polishing, brushed{" "}
                    <Link href="/collection/lapotra" className="link-inline">
                      Lapotra Granite Finish
                    </Link>
                    , or flame-torched{" "}
                    <Link href="/collection/flaming" className="link-inline">
                      Flaming Granite Finish
                    </Link>
                    .
                  </p>
                </div>
              </article>

              <article className="rounded-xs border border-stone/25 bg-ivory-surface overflow-hidden shadow-xs">
                <SiteImage
                  imageKey="infra_inspection_area"
                  alt={imageSlots.infra_inspection_area.alt}
                  className="w-full aspect-[3/2] object-cover"
                />
                <div className="p-6 space-y-2.5">
                  <span className="text-xs font-mono font-semibold uppercase tracking-wider text-sage">
                    Stage 03
                  </span>
                  <h3 className="font-serif text-xl text-obsidian font-normal">
                    Edge Trimming &amp; Inspection Bay
                  </h3>
                  <p className="text-sm text-stone-grey-text leading-relaxed">
                    Bridge edge cutters trim slabs and calibrated tiles to project dimensions before our dedicated inspection area checks surface gloss, edge cleanliness, and diagonal accuracy.
                  </p>
                </div>
              </article>

              <article className="rounded-xs border border-stone/25 bg-ivory-surface overflow-hidden shadow-xs">
                <SiteImage
                  imageKey="infra_delivery_packaging"
                  alt={imageSlots.infra_delivery_packaging.alt}
                  className="w-full aspect-[3/2] object-cover"
                />
                <div className="p-6 space-y-2.5">
                  <span className="text-xs font-mono font-semibold uppercase tracking-wider text-sage">
                    Stage 04
                  </span>
                  <h3 className="font-serif text-xl text-obsidian font-normal">
                    Wooden Crating &amp; Transit Dispatch
                  </h3>
                  <p className="text-sm text-stone-grey-text leading-relaxed">
                    Inspected slabs are bundled in wooden crates with protective lining and corner reinforcement, then prepared for transport flatbeds or shipping containers.
                  </p>
                </div>
              </article>
            </div>

            {/* Verified Facility Record Box */}
            <div className="p-6 rounded-xs border border-stone/25 bg-ivory-surface space-y-3">
              <h3 className="font-sans text-base font-semibold text-obsidian">
                Verified Unit &amp; Registration Details
              </h3>
              <p className="text-sm text-stone-grey-text leading-relaxed">
                Facility operations run at {siteConfig.addresses.physicalUnit.fullAddress} (GSTIN: {siteConfig.gstNumber}), supported by rooftop solar panels. Learn more on{" "}
                <Link
                  href="/company"
                  className="text-obsidian font-medium underline decoration-gold/60 underline-offset-4 hover:text-sage"
                >
                  About Us
                </Link>{" "}
                or browse stone options in{" "}
                <Link
                  href="/collection"
                  className="text-obsidian font-medium underline decoration-gold/60 underline-offset-4 hover:text-sage"
                >
                  Granite Collection
                </Link>
                .
              </p>
            </div>
          </div>
        </Container>
      </Section>

      {/* 3. FAQs */}
      <FaqSection faq={qualityInspectionFaqs} background="ivory" />

      {/* 4. Closing CTA Band */}
      <Section
        background="charcoal"
        spacing="spacious"
        className="relative overflow-hidden hero-gradient-subtle border-t border-gold/20"
      >
        <Container>
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <Eyebrow accent="gold" withLine>
              Direct Factory Inquiry
            </Eyebrow>
            <Heading variant="section" as="h2" className="text-ivory font-normal">
              Discuss Specifications &amp; Inspection Requirements
            </Heading>
            <p className="type-body text-ivory/80 text-base sm:text-lg leading-relaxed">
              Share your required stone variety, finish, thickness, and delivery schedule with our Elkathurthy team.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button href="/get-quote" variant="primary" size="lg">
                Send your quote enquiry
              </Button>
              <Button href="/infrastructure" variant="goldOutline" size="lg">
                View plant infrastructure
              </Button>
            </div>
          </div>
        </Container>
      </Section>
    </div>
  );
}
