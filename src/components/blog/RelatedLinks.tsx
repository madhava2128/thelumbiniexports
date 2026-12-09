import React from "react";
import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { getStoneBySlug } from "@/content/stones";
import { getCorePublicRoutes } from "@/lib/core-routes";
import { Heading } from "@/components/ui";
import { BlogQuoteCta } from "./BlogQuoteCta";

export interface RelatedLinksProps {
  canonicalTopicPage?: string;
  relatedStoneSlugs?: string[];
  className?: string;
}

function derivePrefillContext(stoneSlugs: string[], canonicalTopicPage?: string) {
  const firstSlug = stoneSlugs[0];
  const stone = firstSlug ? getStoneBySlug(firstSlug) : undefined;

  if (stone) {
    const finish =
      stone.slug === "lapotra"
        ? "Lapotra"
        : stone.slug === "flaming"
        ? "Flamed"
        : undefined;
    return {
      prefillStoneSlug: stone.slug,
      prefillFinish: finish,
    };
  }

  if (canonicalTopicPage === "/collection/lapotra") {
    return { prefillStoneSlug: "lapotra", prefillFinish: "Lapotra" };
  }
  if (canonicalTopicPage === "/collection/flaming") {
    return { prefillStoneSlug: "flaming", prefillFinish: "Flamed" };
  }

  return {};
}

/**
 * Displays "Related varieties" links to stone pages referenced in `relatedStones`
 * (using descriptive lowercase-granite anchors such as "Tan Brown granite") alongside
 * the canonical topic guide and the closing "Request a quote" CTA.
 */
export function RelatedLinks({
  canonicalTopicPage,
  relatedStoneSlugs = [],
  className = "",
}: RelatedLinksProps) {
  const coreRoutes = getCorePublicRoutes();
  const topicRoute = canonicalTopicPage
    ? coreRoutes.find((r) => r.path === canonicalTopicPage)
    : undefined;

  const uniqueSlugs = Array.from(new Set(relatedStoneSlugs));
  const stoneLinks = uniqueSlugs
    .map((slug) => getStoneBySlug(slug))
    .filter((stone): stone is NonNullable<typeof stone> => Boolean(stone))
    .map((stone) => ({
      href: `/collection/${stone.slug}`,
      label:
        stone.category === "Finish"
          ? `${stone.name} granite finish`
          : `${stone.name} granite`,
    }));

  const showTopicLink =
    topicRoute && !stoneLinks.some((item) => item.href === topicRoute.path);

  const prefill = derivePrefillContext(uniqueSlugs, canonicalTopicPage);

  return (
    <div className={`space-y-8 ${className}`.trim()}>
      {(stoneLinks.length > 0 || showTopicLink) && (
        <section
          aria-labelledby="related-varieties-heading"
          className="blog-card p-6 sm:p-8 space-y-5"
        >
          <Heading
            id="related-varieties-heading"
            variant="section"
            as="h2"
            className="text-obsidian text-2xl sm:text-3xl border-b border-stone/20 pb-3"
          >
            Related varieties
          </Heading>

          <ul className="space-y-2.5 text-base font-sans">
            {stoneLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-2 text-obsidian font-medium underline decoration-gold/60 underline-offset-4 hover:text-gold-hover transition-colors"
                >
                  <ArrowRight className="h-4 w-4 text-gold shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}

            {showTopicLink && topicRoute && (
              <li>
                <Link
                  href={topicRoute.path}
                  className="inline-flex items-center gap-2 text-obsidian font-medium underline decoration-gold/60 underline-offset-4 hover:text-gold-hover transition-colors"
                >
                  <ArrowRight className="h-4 w-4 text-gold shrink-0" aria-hidden="true" />
                  <span>
                    {topicRoute.path === "/"
                      ? "Visit The Lumbini Exports home page"
                      : `Explore ${topicRoute.title}`}
                  </span>
                </Link>
              </li>
            )}
          </ul>
        </section>
      )}

      {/* Closing CTA (step 8) without embedding any inline form */}
      <aside
        aria-label="Quotation Call to Action"
        className="blog-card border-t-[3px] border-t-gold p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <p className="text-base text-obsidian leading-relaxed max-w-lg">
          Ready with stone selection, thickness, or delivery requirements for our Hanamkonda unit?
        </p>
        <BlogQuoteCta
          prefillStoneSlug={prefill.prefillStoneSlug}
          prefillFinish={prefill.prefillFinish}
        />
      </aside>
    </div>
  );
}
