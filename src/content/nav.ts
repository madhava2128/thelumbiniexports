import { stones } from "./stones";
import { getPublishableCertificates } from "@/lib/certificates";

/**
 * Navigation structure for The Lumbini Exports.
 * Descriptive multi-word page names: Home, About Us, Granite Collection, Our Infrastructure, Request a Quote.
 * Consistent quote action wording: "Request a Quote".
 */

export interface NavItem {
  label: string;
  href: string;
  isCta?: boolean;
}

export const headerNav: NavItem[] = [
  { label: "Home Page", href: "/" },
  { label: "About Us", href: "/company" },
  { label: "Granite Collection", href: "/collection" },
  { label: "Our Infrastructure", href: "/infrastructure" },
  { label: "Granite Blog", href: "/blog" },
  { label: "Request a Quote", href: "/get-quote", isCta: true },
];

export const footerNav = {
  quickLinks: [
    { label: "Lumbini Exports Home", href: "/" },
    { label: "Our Granite Unit", href: "/company" },
    { label: "Stone Varieties", href: "/collection" },
    { label: "Plant & Machinery", href: "/infrastructure" },
    { label: "Granite Exporter Telangana", href: "/granite-exporter-telangana" },
    { label: "Granite Manufacturers Warangal", href: "/granite-manufacturers-warangal" },
    { label: "Granite Blog Guides", href: "/blog" },
    ...(getPublishableCertificates().length > 0
      ? [{ label: "Certifications", href: "/certifications" }]
      : []),
    { label: "Request a granite quote", href: "/get-quote" },
  ],
  collectionLinks: stones.map((stone) => ({
    label:
      stone.category === "Finish"
        ? `${stone.name} Granite Finish`
        : `${stone.name} Granite`,
    href: `/collection/${stone.slug}`,
  })),
  legal: [
    { label: "Terms & Conditions", href: "/terms" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Site Map", href: "/site-map" },
  ],
};
