import React from "react";
import Link from "next/link";
import { Container, Logo, Divider } from "@/components/ui";
import { XIcon, LinkedInIcon } from "@/components/icons";
import { siteConfig, socials, type SocialPlatform } from "@/content/site";
import { footerNav } from "@/content/nav";

function renderSocialIcon(platform: SocialPlatform) {
  switch (platform) {
    case "x":
      return <XIcon className="h-5 w-5" />;
    case "linkedin":
      return <LinkedInIcon className="h-5 w-5" />;
    case "justdial":
      return null;
  }
}

/**
 * Global Footer Component for The Lumbini Exports.
 *
 * Rules:
 * - Charcoal background (bg-obsidian).
 * - Generously spaced layout utilizing the full width with rich typography.
 * - Prominent official logo with zero shader/canvas distortion.
 * - Clear factory & registered office addresses with Google Maps direction link.
 * - Official contact details: Kommaraju Srinadh, primary & secondary phone, WhatsApp, email.
 * - GSTIN registration badge.
 * - Navigation and stone collection directory.
 * - Accessible, responsive, and passes WCAG AA contrast.
 */
export function Footer() {
  return (
    <footer className="w-full bg-obsidian text-ivory border-t border-gold/25 pt-16 pb-20 sm:pb-14">
      <Container size="wide">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-10">
          {/* Column 1: Brand & Factory Details (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="flex flex-col items-start">
              <Logo size="footer" href="/" className="mb-2" />
              <p className="text-sm text-ivory/75 max-w-md leading-relaxed mt-2">
                Suppliers and global exporters of architectural-grade Indian
                granite. Precision cutting and polishing unit in Telangana,
                India.
              </p>

              {socials.length > 0 && (
                <div className="mt-5">
                  <p className="text-[11px] text-stone uppercase tracking-wider mb-2">
                    Follow us
                  </p>
                  <nav
                    aria-label="Social and business profiles"
                    className="flex flex-wrap items-center gap-3"
                  >
                    {socials.map((item) =>
                      item.id === "justdial" ? (
                        <a
                          key={item.id}
                          href={item.url}
                          target="_blank"
                          rel="me noopener noreferrer"
                          className="inline-flex min-h-11 items-center text-xs sm:text-sm text-ivory/85 hover:text-gold underline underline-offset-4 decoration-gold/40 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                        >
                          The Lumbini Exports on Justdial
                        </a>
                      ) : (
                        <a
                          key={item.id}
                          href={item.url}
                          target="_blank"
                          rel="me noopener noreferrer"
                          aria-label={`The Lumbini Exports on ${item.label}`}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-xs border border-gold/35 bg-white/5 text-gold hover:bg-gold/15 hover:border-gold hover:text-gold-light transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                        >
                          {renderSocialIcon(item.id)}
                        </a>
                      )
                    )}
                  </nav>
                </div>
              )}
            </div>

            {/* Address Cards & Registration */}
            <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-ivory/70">
              {/* Factory & Processing Unit */}
              <div className="bg-white/5 border border-gold/15 rounded-sm p-3.5 space-y-1.5 hover:border-gold/30 transition-colors">
                <span className="text-gold font-medium block uppercase tracking-wider text-[11px]">
                  {siteConfig.addresses.physicalUnit.label}
                </span>
                <p className="leading-relaxed text-ivory/80 text-[11px]">
                  {siteConfig.addresses.physicalUnit.fullAddress}
                </p>
                {siteConfig.addresses.physicalUnit.googleMapsUrl && (
                  <a
                    href={siteConfig.addresses.physicalUnit.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-gold hover:underline pt-1"
                  >
                    <span>View on Google Maps</span>
                    <svg className="w-3 h-3" aria-hidden="true">
                      <use href="/icons/sprite.svg#external-link" />
                    </svg>
                  </a>
                )}
              </div>

              {/* Registered Corporate Office */}
              <div className="bg-white/5 border border-gold/15 rounded-sm p-3.5 space-y-1.5 hover:border-gold/30 transition-colors">
                <span className="text-gold font-medium block uppercase tracking-wider text-[11px]">
                  {siteConfig.addresses.registeredOffice.label}
                </span>
                <p className="leading-relaxed text-ivory/80 text-[11px]">
                  {siteConfig.addresses.registeredOffice.fullAddress}
                </p>
                {siteConfig.gstNumber && (
                  <div className="pt-1 border-t border-white/5 mt-1">
                    <span className="text-stone block uppercase tracking-wider text-[10px]">
                      GSTIN
                    </span>
                    <span className="font-mono text-ivory text-[11px] font-medium tracking-wide">
                      {siteConfig.gstNumber}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Column 2: Quick Links (2 cols) */}
          <nav aria-label="Footer navigation" className="lg:col-span-2 space-y-4">
            <p className="type-label text-gold tracking-widest text-xs uppercase border-b border-gold/20 pb-2">
              Navigation
            </p>
            <ul className="space-y-2.5">
              {footerNav.quickLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="footer-link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 3: Granite (2 cols) */}
          <nav aria-label="Granite collection links" className="lg:col-span-2 space-y-4">
            <p className="type-label text-gold tracking-widest text-xs uppercase border-b border-gold/20 pb-2">
              Granite
            </p>
            <ul className="space-y-2.5">
              {footerNav.collectionLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="footer-link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 4: Direct Export Desk & Inquiries (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <p className="type-label text-gold tracking-widest text-xs uppercase border-b border-gold/20 pb-2">
              Export Desk
            </p>
            <div className="space-y-3.5 text-sm text-ivory/85">
              {/* Contact Person */}
              {siteConfig.contactPerson && (
                <div>
                  <span className="text-[11px] text-stone block uppercase tracking-wider">
                    Contact Person
                  </span>
                  <span className="text-ivory font-semibold text-sm block">
                    {siteConfig.contactPerson}
                  </span>
                </div>
              )}

              {/* Email */}
              <div>
                <span className="text-[11px] text-stone block uppercase tracking-wider">
                  Official Email
                </span>
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="hover:text-gold transition-colors underline underline-offset-4 decoration-gold/40 break-all text-xs sm:text-sm"
                >
                  {siteConfig.email}
                </a>
              </div>

              {/* Phone Numbers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {siteConfig.phone && (
                  <div>
                    <span className="text-[11px] text-stone block uppercase tracking-wider">
                      Primary
                    </span>
                    <a
                      href={`tel:${siteConfig.phone.replace(/\s+/g, "")}`}
                      className="hover:text-gold font-mono transition-colors text-xs sm:text-sm block"
                    >
                      {siteConfig.phone}
                    </a>
                  </div>
                )}

                {siteConfig.secondaryPhone && (
                  <div>
                    <span className="text-[11px] text-stone block uppercase tracking-wider">
                      Secondary
                    </span>
                    <a
                      href={`tel:${siteConfig.secondaryPhone.replace(/\s+/g, "")}`}
                      className="hover:text-gold font-mono transition-colors text-xs sm:text-sm block"
                    >
                      {siteConfig.secondaryPhone}
                    </a>
                  </div>
                )}
              </div>

              {/* WhatsApp Direct Action */}
              {siteConfig.whatsApp && (
                <div className="pt-2">
                  <a
                    href={`https://wa.me/${siteConfig.whatsApp.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xs bg-[#25D366]/15 border border-[#25D366]/40 text-[#25D366] hover:bg-[#25D366]/25 transition-colors text-xs font-medium"
                  >
                    <svg className="w-4 h-4" aria-hidden="true">
                      <use href="/icons/sprite.svg#whatsapp-btn" />
                    </svg>
                    <span>Chat on WhatsApp</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Thin gold divider above bottom bar */}
        <Divider variant="solid" className="my-10 border-gold/20" />

        {/* Bottom bar with legal & copyright */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ivory/65">
          <p>
            &copy; 2026 {siteConfig.name}. All rights reserved.
          </p>

          <nav aria-label="Legal and site map links" className="flex flex-wrap items-center gap-6">
            {footerNav.legal.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:text-gold transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </Container>
    </footer>
  );
}
