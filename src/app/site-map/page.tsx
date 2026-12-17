import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section, Heading, Eyebrow, Breadcrumbs } from "@/components/ui";
import { FaqSection } from "@/components/sections";
import { siteMapFaqs } from "@/content/faqs";
import { getPublicRoutes, type PublicRoute } from "@/lib/routes";
import { siteMapIndexable } from "@/content/site";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = siteMapIndexable
  ? buildMetadata("site-map")
  : buildMetadata("site-map", { index: false, follow: true });

function RouteList({ items }: { items: PublicRoute[] }) {
  return (
    <ul className="space-y-3">
      {items.map((route) => (
        <li
          key={route.path}
          className="border-b border-stone/15 pb-2.5 last:border-b-0 last:pb-0 flex items-baseline justify-between gap-4"
        >
          <Link
            href={route.path}
            className="font-sans text-base text-obsidian hover:text-gold-hover transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold rounded-xs py-0.5 font-medium underline decoration-gold/40 underline-offset-4 hover:decoration-gold"
          >
            {route.path === "/" ? "Lumbini Exports Homepage" : route.title}
          </Link>
          <span className="font-mono text-xs text-stone-grey-text shrink-0">
            {route.path}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function SiteMapPage() {
  const routes = getPublicRoutes();
  const mainRoutes = routes.filter((r) => r.group === "Main");
  const colourRoutes = routes.filter((r) => r.group === "Collection - Colours");
  const finishRoutes = routes.filter((r) => r.group === "Collection - Finishes");
  const blogArticleRoutes = routes.filter((r) => r.group === "Blog articles");
  const legalRoutes = routes.filter((r) => r.group === "Legal");
  const collectionRoute = mainRoutes.find((r) =>
    colourRoutes[0]?.path.startsWith(`${r.path}/`)
  );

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
            <Breadcrumbs path="/site-map" variant="onDark" className="mb-2" />

            <Eyebrow accent="gold" withLine>
              Website Directory
            </Eyebrow>
            <Heading variant="display" as="h1" className="text-ivory">
              Site Map
            </Heading>
            <p className="type-body text-ivory/80 text-lg sm:text-xl font-normal leading-relaxed">
              Site Map for The Lumbini Exports in Hanamkonda, Telangana, listing every public page across company background, granite varieties, processing facilities, and legal notices.
            </p>
          </div>
        </Container>
      </Section>

      {/* 2. Grouped Route Directory (Ivory) */}
      <Section background="ivory" spacing="spacious">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-start">
            {/* Column 1: Main & Legal */}
            <div className="space-y-8">
              <section
                aria-labelledby="sitemap-main-heading"
                className="rounded-xs border border-stone/25 border-t-[3px] border-t-gold bg-ivory-surface p-6 sm:p-8 shadow-xs space-y-5"
              >
                <Heading
                  id="sitemap-main-heading"
                  variant="section"
                  as="h2"
                  className="text-obsidian text-2xl sm:text-3xl border-b border-stone/20 pb-3"
                >
                  Main Pages
                </Heading>
                <RouteList items={mainRoutes} />
              </section>

              <section
                aria-labelledby="sitemap-legal-heading"
                className="rounded-xs border border-stone/25 bg-ivory-surface p-6 sm:p-8 shadow-xs space-y-5"
              >
                <Heading
                  id="sitemap-legal-heading"
                  variant="section"
                  as="h2"
                  className="text-obsidian text-2xl sm:text-3xl border-b border-stone/20 pb-3"
                >
                  Legal &amp; Directory
                </Heading>
                <RouteList items={legalRoutes} />
              </section>
            </div>

            {/* Column 2: Collection (Colours & Finishes sub-lists) */}
            <section
              aria-labelledby="sitemap-collection-heading"
              className="rounded-xs border border-stone/25 border-t-[3px] border-t-gold bg-ivory-surface p-6 sm:p-8 shadow-xs space-y-6"
            >
              <div className="flex items-baseline justify-between gap-4 border-b border-stone/20 pb-3">
                <Heading
                  id="sitemap-collection-heading"
                  variant="section"
                  as="h2"
                  className="text-obsidian text-2xl sm:text-3xl"
                >
                  Granite Collection
                </Heading>
                {collectionRoute && (
                  <Link
                    href={collectionRoute.path}
                    className="text-xs font-sans font-semibold uppercase tracking-wider text-obsidian underline decoration-gold hover:text-gold-hover transition-colors"
                  >
                    View Granite Collection
                  </Link>
                )}
              </div>

              <div className="space-y-6">
                <div className="space-y-3">
                  <h3 className="text-xs font-sans font-bold uppercase tracking-wider text-sage border-b border-stone/15 pb-1.5">
                    Colours
                  </h3>
                  <RouteList items={colourRoutes} />
                </div>

                <div className="space-y-3">
                  <h3 className="text-xs font-sans font-bold uppercase tracking-wider text-sage border-b border-stone/15 pb-1.5">
                    Finishes
                  </h3>
                  <RouteList items={finishRoutes} />
                </div>

                {blogArticleRoutes.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-sans font-bold uppercase tracking-wider text-sage border-b border-stone/15 pb-1.5">
                      Granite Blog Articles
                    </h3>
                    <RouteList items={blogArticleRoutes} />
                  </div>
                )}
              </div>
            </section>
          </div>
        </Container>
      </Section>

      {/* 3. Site Map FAQs */}
      <FaqSection faq={siteMapFaqs} background="ivory" />
    </div>
  );
}
