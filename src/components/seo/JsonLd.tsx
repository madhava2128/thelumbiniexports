import React from "react";
import { siteConfig, socials } from "@/content/site";
import { imageSlots } from "@/content/images";
import { type StoneItem } from "@/content/stones";
import type { BlogPost } from "@/lib/blog";
import { getProductionWwwHost, toAbsoluteUrl, type BreadcrumbItem } from "@/lib/routes";
import { stripStrongMarkers } from "@/lib/text";

export function JsonLd({
  data,
}: {
  data: Record<string, unknown> | Record<string, unknown>[];
}) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data),
      }}
    />
  );
}

/**
 * Generates Organization + LocalBusiness and WebSite structured data for Home page.
 * Includes only facts visibly rendered on the page (name, addresses, phone, email, foundingDate, Google Maps URL).
 */
export function getHomeJsonLd() {
  const baseUrl = getProductionWwwHost();
  const heroImage = imageSlots.hero_primary.src
    ? toAbsoluteUrl(imageSlots.hero_primary.src, baseUrl)
    : undefined;
  const sameAs = socials.filter((item) => item.includeInSameAs).map((item) => item.url);

  const organization = {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness"],
    "@id": `${baseUrl}/#organization`,
    name: siteConfig.name,
    legalName: siteConfig.legalName,
    url: baseUrl,
    logo: toAbsoluteUrl("/brand/logo-light.png", baseUrl),
    ...(heroImage ? { image: heroImage } : {}),
    foundingDate: String(siteConfig.establishedYear),
    email: siteConfig.email,
    telephone: siteConfig.phone,
    ...(siteConfig.addresses.physicalUnit.googleMapsUrl
      ? { hasMap: siteConfig.addresses.physicalUnit.googleMapsUrl }
      : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
    areaServed: {
      "@type": "Country",
      name: "India",
    },
    address: [
      {
        "@type": "PostalAddress",
        streetAddress: siteConfig.addresses.physicalUnit.line1,
        addressLocality: siteConfig.addresses.physicalUnit.villageMandal || "Elkathurthy Mandal",
        addressRegion: "Telangana",
        postalCode: siteConfig.addresses.physicalUnit.postalCode || "505476",
        addressCountry: "IN",
      },
      {
        "@type": "PostalAddress",
        streetAddress: siteConfig.addresses.registeredOffice.line1,
        addressLocality: "Waddepally, Hanamkonda",
        addressRegion: "Telangana",
        addressCountry: "IN",
      },
    ],
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: siteConfig.phone,
        email: siteConfig.email,
        contactType: "sales",
      },
    ],
  };

  const webSite = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: baseUrl,
  };

  return [organization, webSite];
}

/**
 * Generates LocalBusiness structured data for the Company / Unit page.
 * Strictly mirrors confirmed facility facts from `siteConfig` and `imageSlots`.
 */
export function getCompanyLocalBusinessJsonLd() {
  const baseUrl = getProductionWwwHost();
  const unitImage = imageSlots.company_unit_exterior.src
    ? toAbsoluteUrl(imageSlots.company_unit_exterior.src, baseUrl)
    : undefined;
  const sameAs = socials.filter((item) => item.includeInSameAs).map((item) => item.url);

  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: siteConfig.name,
    url: toAbsoluteUrl("/company", baseUrl),
    logo: toAbsoluteUrl("/brand/logo-light.png", baseUrl),
    ...(unitImage ? { image: unitImage } : {}),
    foundingDate: String(siteConfig.establishedYear),
    email: siteConfig.email,
    telephone: siteConfig.phone,
    ...(siteConfig.addresses.physicalUnit.googleMapsUrl
      ? { hasMap: siteConfig.addresses.physicalUnit.googleMapsUrl }
      : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.addresses.physicalUnit.line1,
      addressLocality:
        siteConfig.addresses.physicalUnit.villageMandal || "Elkathurthy Mandal",
      addressRegion: "Telangana",
      postalCode: siteConfig.addresses.physicalUnit.postalCode || "505476",
      addressCountry: "IN",
    },
  };
}

/**
 * Generates BreadcrumbList structured data from canonical breadcrumb items.
 */
export function getBreadcrumbJsonLd(
  items: { name: string; path: string; url?: string }[] | BreadcrumbItem[]
) {
  const baseUrl = getProductionWwwHost();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url
        ? item.url
        : item.path.startsWith("http")
        ? item.path
        : toAbsoluteUrl(item.path, baseUrl),
    })),
  };
}

/**
 * Generates ItemList structured data for Collection page.
 */
export function getCollectionJsonLd(stones: StoneItem[]) {
  const baseUrl = getProductionWwwHost();
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Granite Collection - ${siteConfig.name}`,
    itemListElement: stones.map((stone, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: stone.name,
      url: toAbsoluteUrl(`/collection/${stone.slug}`, baseUrl),
    })),
  };
}

/**
 * Generates Product structured data for a Stone page.
 * Every field matches visible page content. Strictly NO offers, prices, ratings or reviews.
 */
export function getStoneProductJsonLd(stone: StoneItem) {
  const baseUrl = getProductionWwwHost();
  const mainSlot = imageSlots[stone.imageKeys.main];
  const imageUrl = mainSlot?.src
    ? toAbsoluteUrl(mainSlot.src, baseUrl)
    : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: stone.name,
    description: stripStrongMarkers(`${stone.shortDescription} ${stone.longDescription}`),
    ...(imageUrl ? { image: imageUrl } : {}),
    category: `Natural Granite - ${stone.category}`,
    brand: {
      "@type": "Brand",
      name: siteConfig.name,
    },
    manufacturer: {
      "@type": "Organization",
      name: siteConfig.name,
      url: baseUrl,
    },
  };
}

/**
 * Generates Blog + ItemList structured data for `/blog`.
 */
export function getBlogListJsonLd(posts: BlogPost[]) {
  const baseUrl = getProductionWwwHost();
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Granite Blog",
    url: toAbsoluteUrl("/blog", baseUrl),
    publisher: {
      "@id": `${baseUrl}/#organization`,
    },
    ...(posts.length > 0
      ? {
          mainEntity: {
            "@type": "ItemList",
            itemListElement: posts.map((post, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: post.title,
              url: toAbsoluteUrl(`/blog/${post.slug}`, baseUrl),
            })),
          },
        }
      : {}),
  };
}

/**
 * Generates BlogPosting structured data for a published Granite Blog article.
 * References the existing Organization node by `@id`; emits only properties visible on the page.
 */
export function getBlogPostingJsonLd(post: BlogPost) {
  const baseUrl = getProductionWwwHost();
  const articleUrl = toAbsoluteUrl(`/blog/${post.slug}`, baseUrl);
  const slot = imageSlots[post.coverImage];
  const imageUrl = slot?.src ? toAbsoluteUrl(slot.src, baseUrl) : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    ...(post.updatedAt ? { dateModified: post.updatedAt } : {}),
    mainEntityOfPage: articleUrl,
    ...(imageUrl ? { image: imageUrl } : {}),
    publisher: {
      "@id": `${baseUrl}/#organization`,
    },
  };
}
