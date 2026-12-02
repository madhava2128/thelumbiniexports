import { stones } from "./stones";

/**
 * Navigation structure for The Lumbini Exports.
 * Consistent page names: Home, Company, Collection, Infrastructure, Request a Quote.
 * Consistent quote action wording: "Request a Quote".
 */

export interface NavItem {
  label: string;
  href: string;
  isCta?: boolean;
}

export const headerNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Company", href: "/company" },
  { label: "Collection", href: "/collection" },
  { label: "Infrastructure", href: "/infrastructure" },
  { label: "Request a Quote", href: "/get-quote", isCta: true },
];

export const footerNav = {
  quickLinks: headerNav.map(({ label, href }) => ({ label, href })),
  collectionLinks: stones.map((stone) => ({
    label: stone.category === "Finish" ? `${stone.name} (Finish)` : stone.name,
    href: `/collection/${stone.slug}`,
  })),
  legal: [
    { label: "Terms & Conditions", href: "/terms" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Site Map", href: "/site-map" },
  ],
};
