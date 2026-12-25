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
import { FaqSection } from "@/components/sections";
import { graniteComparisonFaqs } from "@/content/faqs";
import { graniteComparisonContent } from "@/content/stones";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata("granite-comparison");

export default function GraniteComparisonPage() {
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
              path="/granite-comparison"
              variant="onDark"
              className="mb-2"
            />

            <Eyebrow accent="gold" withLine>
              Buyer Specification Guide
            </Eyebrow>
            <Heading variant="display" as="h1" className="text-ivory leading-tight">
              Granite Comparison: Formats, Colours &amp; Finishes
            </Heading>
            <p className="type-body text-ivory/80 text-lg sm:text-xl font-normal leading-relaxed">
              <StrongText text={graniteComparisonContent.headerIntro} />
            </p>
            <p className="text-sm text-ivory/80 leading-relaxed">
              Explore our{" "}
              <Link href="/collection" className="link-inline-dark">
                Granite Catalogue
              </Link>
              , inspect{" "}
              <Link href="/infrastructure/quality-inspection" className="link-inline-dark">
                Quality &amp; Inspection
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

      {/* 2. Granite Formats Comparison (Ivory) */}
      <Section background="ivory" spacing="spacious" className="border-b border-stone/20">
        <Container>
          <div className="max-w-5xl mx-auto space-y-8">
            <div className="space-y-3">
              <Eyebrow accent="gold" withLine>
                Formats &amp; Thicknesses
              </Eyebrow>
              <Heading variant="section" as="h2" className="text-obsidian">
                Gangsaw Slabs vs. Cutter Slabs vs. Calibrated Tiles
              </Heading>
              <p className="type-body text-stone-grey-text text-base sm:text-lg leading-relaxed max-w-3xl">
                <StrongText text={graniteComparisonContent.formatsIntro} />
              </p>
            </div>

            <div className="overflow-x-auto rounded-xs border border-stone/25 bg-ivory-surface">
              <table className="w-full text-left border-collapse text-sm">
                <caption className="px-4 py-2.5 text-left font-sans text-xs font-semibold uppercase tracking-wider text-stone-grey-text bg-ivory border-b border-stone/20">
                  Granite slab formats, calibrated thicknesses, and project applications
                </caption>
                <thead>
                  <tr className="border-b border-stone/25 bg-obsidian text-ivory">
                    <th scope="col" className="px-4 py-3 font-sans font-semibold">Format</th>
                    <th scope="col" className="px-4 py-3 font-sans font-semibold">Thickness Options</th>
                    <th scope="col" className="px-4 py-3 font-sans font-semibold">Processing &amp; Sizing</th>
                    <th scope="col" className="px-4 py-3 font-sans font-semibold">Best Suited For</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone/20 text-stone-grey-text">
                  <tr>
                    <th scope="row" className="px-4 py-3.5 font-semibold text-obsidian">Gangsaw Slabs</th>
                    <td className="px-4 py-3.5">18 mm, 20 mm, 30 mm, custom</td>
                    <td className="px-4 py-3.5">Full-format dimensional slabs from large blocks</td>
                    <td className="px-4 py-3.5">Kitchen islands, long countertops, lobby feature walls</td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-4 py-3.5 font-semibold text-obsidian">Cutter Slabs</th>
                    <td className="px-4 py-3.5">18 mm, 20 mm, 30 mm, custom</td>
                    <td className="px-4 py-3.5">Multi-blade sawed slabs in manageable widths</td>
                    <td className="px-4 py-3.5">Staircase treads, risers, window sills, vanity tops</td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-4 py-3.5 font-semibold text-obsidian">Calibrated Tiles</th>
                    <td className="px-4 py-3.5">18 mm, 20 mm, custom</td>
                    <td className="px-4 py-3.5">Standard 300×300, 600×600, and 600×1200 mm modular cuts</td>
                    <td className="px-4 py-3.5">Commercial corridors, residential floors, wall cladding</td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-4 py-3.5 font-semibold text-obsidian">Cut-to-Size &amp; Blocks</th>
                    <td className="px-4 py-3.5">20 mm, 30 mm, 40 mm, rough blocks</td>
                    <td className="px-4 py-3.5">Bridge-sawed to architectural drawings or rough quarry blocks</td>
                    <td className="px-4 py-3.5">Driveways, civic plazas, facade panels, wholesale processing</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p className="text-sm text-stone-grey-text leading-relaxed">
              Comparing large worktops against modular floor runs? See our{" "}
              <Link href="/blog/granite-slabs-or-tiles-difference" className="link-inline">
                granite slabs vs. granite tiles decision guide
              </Link>{" "}
              for sizing, joints, and fabrication planning.
            </p>
          </div>
        </Container>
      </Section>

      {/* 3. Brown Granite Comparison: Tan Brown vs Peacock Brown */}
      <Section background="ivory" spacing="default" className="border-b border-stone/20 bg-ivory/60">
        <Container>
          <div className="max-w-5xl mx-auto space-y-8">
            <div className="space-y-3">
              <Eyebrow accent="gold" withLine>
                Brown Granite Range
              </Eyebrow>
              <Heading variant="section" as="h2" className="text-obsidian">
                Tan Brown vs. Peacock Brown Granite
              </Heading>
              <p className="type-body text-stone-grey-text text-base sm:text-lg leading-relaxed max-w-3xl">
                <StrongText text={graniteComparisonContent.brownIntro} />
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <article className="group relative p-6 rounded-xs border border-stone/25 bg-ivory-surface space-y-3 hover:border-gold/50 transition-colors">
                <h3 className="font-serif text-2xl text-obsidian font-normal">
                  Tan Brown Granite
                </h3>
                <p className="text-sm text-stone-grey-text leading-relaxed">
                  Defined by bold contrast between reddish-brown crystal clusters and a deep brown matrix. Commonly chosen where visible mineral character is wanted on kitchen worktops, reception counters, exterior steps, and facade cladding.
                </p>
                <div className="pt-1 flex items-center justify-between text-xs font-sans font-semibold uppercase tracking-wider text-obsidian group-hover:text-gold-hover transition-colors">
                  <Link
                    href="/collection/tan-brown"
                    className="underline decoration-gold/60 underline-offset-4 after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-gold rounded-xs"
                  >
                    View Tan Brown Granite details
                  </Link>
                  <span className="text-gold" aria-hidden="true">&rarr;</span>
                </div>
              </article>

              <article className="group relative p-6 rounded-xs border border-stone/25 bg-ivory-surface space-y-3 hover:border-gold/50 transition-colors">
                <h3 className="font-serif text-2xl text-obsidian font-normal">
                  Peacock Brown Granite
                </h3>
                <p className="text-sm text-stone-grey-text leading-relaxed">
                  Features a tighter, balanced dark-brown mineral grain across the slab face. Favoured on wide commercial corridors, hall flooring, bar counters, and continuous interior wall panelling where adjacent slabs must blend evenly.
                </p>
                <div className="pt-1 flex items-center justify-between text-xs font-sans font-semibold uppercase tracking-wider text-obsidian group-hover:text-gold-hover transition-colors">
                  <Link
                    href="/collection/peacock-brown"
                    className="underline decoration-gold/60 underline-offset-4 after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-gold rounded-xs"
                  >
                    View Peacock Brown Granite details
                  </Link>
                  <span className="text-gold" aria-hidden="true">&rarr;</span>
                </div>
              </article>
            </div>
          </div>
        </Container>
      </Section>

      {/* 4. Blue Granite Comparison: Royal Blue vs Safari Blue vs Honey Blue */}
      <Section background="ivory" spacing="default" className="border-b border-stone/20">
        <Container>
          <div className="max-w-5xl mx-auto space-y-8">
            <div className="space-y-3">
              <Eyebrow accent="gold" withLine>
                Blue Granite Range
              </Eyebrow>
              <Heading variant="section" as="h2" className="text-obsidian">
                Royal Blue vs. Safari Blue vs. Honey Blue Granite
              </Heading>
              <p className="type-body text-stone-grey-text text-base sm:text-lg leading-relaxed max-w-3xl">
                Our three blue-toned granites range from deep charcoal-blue architectural slabs to cool neutral paving and warm honey-flecked surfaces.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <article className="group relative p-6 rounded-xs border border-stone/25 bg-ivory-surface space-y-3 hover:border-gold/50 transition-colors">
                <h3 className="font-serif text-xl text-obsidian font-normal">
                  Royal Blue Granite
                </h3>
                <p className="text-sm text-stone-grey-text leading-relaxed">
                  Deep dark-blue crystals paired with subtle charcoal grey. Delivers a strong, dark focal surface for feature walls, reception counters, and high-traffic commercial floors.
                </p>
                <div className="pt-1 flex items-center justify-between text-xs font-sans font-semibold uppercase tracking-wider text-obsidian group-hover:text-gold-hover transition-colors">
                  <Link
                    href="/collection/royal-blue"
                    className="underline decoration-gold/60 underline-offset-4 after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-gold rounded-xs"
                  >
                    View Royal Blue Granite details
                  </Link>
                  <span className="text-gold" aria-hidden="true">&rarr;</span>
                </div>
              </article>

              <article className="group relative p-6 rounded-xs border border-stone/25 bg-ivory-surface space-y-3 hover:border-gold/50 transition-colors">
                <h3 className="font-serif text-xl text-obsidian font-normal">
                  Safari Blue Granite
                </h3>
                <p className="text-sm text-stone-grey-text leading-relaxed">
                  Cool, mid-tone blue-grey hues with steady mineral movement. Well suited to large-format floor tiling, vanity tops, facades, and exterior pathway paving.
                </p>
                <div className="pt-1 flex items-center justify-between text-xs font-sans font-semibold uppercase tracking-wider text-obsidian group-hover:text-gold-hover transition-colors">
                  <Link
                    href="/collection/safari-blue"
                    className="underline decoration-gold/60 underline-offset-4 after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-gold rounded-xs"
                  >
                    View Safari Blue Granite details
                  </Link>
                  <span className="text-gold" aria-hidden="true">&rarr;</span>
                </div>
              </article>

              <article className="group relative p-6 rounded-xs border border-stone/25 bg-ivory-surface space-y-3 hover:border-gold/50 transition-colors">
                <h3 className="font-serif text-xl text-obsidian font-normal">
                  Honey Blue Granite
                </h3>
                <p className="text-sm text-stone-grey-text leading-relaxed">
                  Blends warm golden honey crystals into a cool blue-grey matrix, pairing naturally with warm wood cabinetry on kitchen islands, decorative panels, and hotel lobbies.
                </p>
                <div className="pt-1 flex items-center justify-between text-xs font-sans font-semibold uppercase tracking-wider text-obsidian group-hover:text-gold-hover transition-colors">
                  <Link
                    href="/collection/honey-blue"
                    className="underline decoration-gold/60 underline-offset-4 after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-gold rounded-xs"
                  >
                    View Honey Blue Granite details
                  </Link>
                  <span className="text-gold" aria-hidden="true">&rarr;</span>
                </div>
              </article>
            </div>

            <div className="p-5 rounded-xs border border-stone/20 bg-ivory-surface text-sm text-stone-grey-text">
              Need slip-resistant exterior surfaces? Compare mechanically brushed{" "}
              <Link
                href="/collection/lapotra"
                className="text-obsidian font-medium underline decoration-gold/60 underline-offset-4 hover:text-gold-hover"
              >
                Lapotra Granite Finish
              </Link>{" "}
              and flame-torched{" "}
              <Link
                href="/collection/flaming"
                className="text-obsidian font-medium underline decoration-gold/60 underline-offset-4 hover:text-gold-hover"
              >
                Flaming Granite Finish
              </Link>
              , or review processing machinery on{" "}
              <Link
                href="/infrastructure"
                className="text-obsidian font-medium underline decoration-gold/60 underline-offset-4 hover:text-gold-hover"
              >
                Our Infrastructure
              </Link>
              .
            </div>
          </div>
        </Container>
      </Section>

      {/* 5. FAQs */}
      <FaqSection faq={graniteComparisonFaqs} background="ivory" />

      {/* 6. Closing CTA Band */}
      <Section
        background="charcoal"
        spacing="spacious"
        className="relative overflow-hidden hero-gradient-subtle border-t border-gold/20"
      >
        <Container>
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <Eyebrow accent="gold" withLine>
              Custom Specifications
            </Eyebrow>
            <Heading variant="section" as="h2" className="text-ivory font-normal">
              Ready to Price Your Format and Finish?
            </Heading>
            <p className="type-body text-ivory/80 text-base sm:text-lg leading-relaxed">
              Send your chosen stone, thickness, and quantity through our quote form for direct factory pricing from Hanamkonda, Telangana.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button href="/get-quote" variant="primary" size="lg">
                Send your quote enquiry
              </Button>
              <Button href="/collection" variant="goldOutline" size="lg">
                View Granite Collection
              </Button>
            </div>
          </div>
        </Container>
      </Section>
    </div>
  );
}
