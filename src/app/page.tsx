import type { Metadata } from "next";
import {
  HomeHero,
  HomePillars,
  HomeFeaturedStones,
  HomeAboutTeaser,
  HomeHowWeWork,
  HomeRegistrationsStrip,
  HomeClosingCta,
  FaqSection,
} from "@/components/sections";
import { homeFaqs } from "@/content/faqs";
import { JsonLd, getWebSiteJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata("home");

export default function HomePage() {
  return (
    <div className="flex-1">
      {/* Structured data: WebSite (sitewide Organization is output once from RootLayout) */}
      <JsonLd data={getWebSiteJsonLd()} />

      {/* 1. Hero Section (Charcoal-to-black gradient, single H1, persistent CTA) */}
      <HomeHero />

      {/* 2. Three Value Pillars (Ivory, in-house processing, stone varieties, shipping) */}
      <HomePillars />

      {/* 3. Featured Stones (All seven stones from catalog, View Collection button) */}
      <HomeFeaturedStones />

      {/* 4. About Teaser (Charcoal band, established 2023, Elkathurthy facility link) */}
      <HomeAboutTeaser />

      {/* 5. How We Work (Process strip linking to Machines, Facilities, Delivery) */}
      <HomeHowWeWork />

      {/* 5a. Registrations Strip (hidden automatically if 0 publishable certificates) */}
      <HomeRegistrationsStrip />

      {/* 5b. Frequently Asked Questions */}
      <FaqSection faq={homeFaqs} background="ivory" />

      <HomeClosingCta />
    </div>
  );
}
