import React from "react";
import { siteConfig, socials } from "@/content/site";
import { imageSlots } from "@/content/images";
import type { BlogPost } from "@/lib/blog";
import { getProductionWwwHost, toAbsoluteUrl, type BreadcrumbItem } from "@/lib/routes";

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
 * Generates the single sitewide Organization + LocalBusiness entity node (`#organization`),
 * output once per page from the root layout.
 * Every field comes strictly from verified entries in `src/content/site.ts`.
 */
export function getOrganizationJsonLd() {
  const baseUrl = getProductionWwwHost();
  const unitImage = imageSlots.hero_primary.src
    ? toAbsoluteUrl(imageSlots.hero_primary.src, baseUrl)
    : undefined;
  const sameAs = socials.filter((item) => item.includeInSameAs).map((item) => item.url);

  const unitAddress = {
    "@type": "PostalAddress",
    streetAddress: siteConfig.addresses.physicalUnit.line1,
    addressLocality:
      siteConfig.addresses.physicalUnit.villageMandal || "Elkathurthy Mandal",
    addressRegion: "Telangana",
    postalCode: siteConfig.addresses.physicalUnit.postalCode || "505476",
    addressCountry: "IN",
  };

  const registeredOfficePlace =
    siteConfig.includeRegisteredOfficeInSchema
      ? [
          {
            "@type": "Place",
            name: "Registered office",
            address: {
              "@type": "PostalAddress",
              streetAddress: siteConfig.addresses.registeredOffice.line1,
              addressLocality: "Waddepally, Hanamkonda",
              addressRegion: "Telangana",
              addressCountry: "IN",
            },
          },
        ]
      : undefined;

  const geo =
    siteConfig.coordinates
      ? {
          "@type": "GeoCoordinates",
          latitude: siteConfig.coordinates.latitude,
          longitude: siteConfig.coordinates.longitude,
        }
      : undefined;

  const openingHoursSpecification =
    siteConfig.openingHours && siteConfig.openingHours.length > 0
      ? siteConfig.openingHours.map((entry) => ({
          "@type": "OpeningHoursSpecification",
          dayOfWeek: entry.days,
          opens: entry.opens,
          closes: entry.closes,
        }))
      : undefined;

  const areaServed = siteConfig.exportCountries.map((countryName) => ({
    "@type": "Country",
    name: countryName,
  }));

  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness"],
    "@id": `${baseUrl}/#organization`,
    name: siteConfig.name,
    url: baseUrl,
    logo: toAbsoluteUrl("/brand/logo-light.png", baseUrl),
    ...(unitImage ? { image: unitImage } : {}),
    description: siteConfig.description,
    ...(siteConfig.phone ? { telephone: siteConfig.phone } : {}),
    email: siteConfig.email,
    foundingDate: String(siteConfig.establishedYear),
    address: unitAddress,
    ...(sameAs.length > 0 ? { sameAs } : {}),
    ...(registeredOfficePlace ? { location: registeredOfficePlace } : {}),
    ...(geo ? { geo } : {}),
    ...(openingHoursSpecification ? { openingHoursSpecification } : {}),
    areaServed,
  };
}

/**
 * Generates WebSite structured data for the Home page.
 */
export function getWebSiteJsonLd() {
  const baseUrl = getProductionWwwHost();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: baseUrl,
    publisher: {
      "@id": `${baseUrl}/#organization`,
    },
  };
}

/**
 * Generates AboutPage structured data for `/company`, referencing the single `#organization` entity
 * without repeating business details.
 */
export function getCompanyWebPageJsonLd() {
  const baseUrl = getProductionWwwHost();
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${toAbsoluteUrl("/company", baseUrl)}/#webpage`,
    url: toAbsoluteUrl("/company", baseUrl),
    name: "Granite Company in Telangana",
    about: {
      "@id": `${baseUrl}/#organization`,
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
export function getCollectionJsonLd(stones: { slug: string; name: string }[]) {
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
