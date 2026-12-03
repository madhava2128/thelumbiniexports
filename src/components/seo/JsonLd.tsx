import React from "react";
import { siteConfig } from "@/content/site";
import { imageSlots } from "@/content/images";
import { type StoneItem } from "@/content/stones";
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
 * Generates Organization and WebSite structured data for Home page.
 * Includes only facts visibly rendered on the page (name, addresses, phone, email, foundingDate).
 */
export function getHomeJsonLd() {
  const baseUrl = getProductionWwwHost();

  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    legalName: siteConfig.legalName,
    url: baseUrl,
    logo: toAbsoluteUrl("/brand/logo-light.png", baseUrl),
    foundingDate: String(siteConfig.establishedYear),
    email: siteConfig.email,
    telephone: siteConfig.phone,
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
    description: `${stone.shortDescription} ${stone.longDescription}`,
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
