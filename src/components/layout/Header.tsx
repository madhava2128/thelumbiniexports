"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { headerNav } from "@/content/nav";
import { MobileNav } from "./MobileNav";
import { cn } from "@/lib/utils";

/**
 * Global Header Component for The Lumbini Exports.
 *
 * Rules:
 * - Logo on the left (never placed over hero video).
 * - Navigation links: Home, About Us, Granite Collection, Our Infrastructure.
 * - Active page highlighted with a thin gold underline.
 * - Persistent gold "Request a Quote" button on the right.
 * - Always solid Obsidian Charcoal above page content.
 */
export function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = headerNav.filter((item) => !item.isCta);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 w-full bg-obsidian border-b border-gold/20 shadow-lg">
        <Container size="wide">
          <div className="flex h-[72px] md:h-24 items-center justify-between gap-4">
            {/* Textless Buddha emblem logo on solid Obsidian background */}
            <div className="flex shrink-0 items-center">
              <Logo
                size="header"
                href="/"
                alt="The Lumbini Exports logo"
              />
            </div>

            {/* Desktop Navigation Links */}
            <nav
              aria-label="Primary Navigation"
              className="hidden lg:flex items-center gap-6 xl:gap-8"
            >
              {navLinks.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "relative py-2.5 type-nav tracking-wide whitespace-nowrap transition-colors duration-200 select-none",
                      isActive
                        ? "text-gold font-medium"
                        : "text-ivory/85 hover:text-gold"
                    )}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        className="absolute bottom-0 left-0 right-0 h-[2px] bg-gold rounded-full transition-all duration-200"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Right actions: Persistent Gold "Request a Quote" button & Mobile Hamburger */}
            <div className="flex items-center gap-4">
              <div className="hidden sm:block">
                <Button
                  href="/get-quote"
                  variant="primary"
                  size="sm"
                  className="shadow-sm font-semibold tracking-wider text-xs px-5 py-2.5"
                >
                  Request a Quote
                </Button>
              </div>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="flex lg:hidden h-11 w-11 items-center justify-center rounded-sm border border-gold/30 text-ivory hover:border-gold hover:text-gold hover:bg-gold/10 transition-colors focus-visible:outline-2 focus-visible:outline-gold"
                aria-expanded={mobileMenuOpen}
                aria-label="Open mobile navigation menu"
              >
                <svg className="h-6 w-6" aria-hidden="true">
                  <use href="/icons/sprite.svg#menu" />
                </svg>
              </button>
            </div>
          </div>
        </Container>
      </header>

      {/* Spacer so header always sits above page content and never overlaps the hero video */}
      <div className="h-[72px] md:h-24 w-full shrink-0 bg-obsidian" aria-hidden="true" />

      {/* Mobile Drawer Navigation */}
      <MobileNav
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        pathname={pathname}
      />
    </>
  );
}
