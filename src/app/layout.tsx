import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import { Header, Footer, FloatingWhatsApp } from "@/components/layout";
import { Tags } from "@/components/analytics/Tags";
import { JsonLd, getOrganizationJsonLd } from "@/components/seo/JsonLd";
import { getProductionWwwHost, isProductionEnvironment } from "@/lib/site-url";
import {
  buildSocialMetadata,
  DEFAULT_OG_IMAGE,
  TITLE_TEMPLATE,
} from "@/lib/metadata";
import { seoPages } from "@/content/seo";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const siteUrl = getProductionWwwHost();
const isProduction = isProductionEnvironment();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: seoPages.home.title,
    template: TITLE_TEMPLATE,
  },
  description: seoPages.home.description,
  alternates: {
    types: {
      "application/rss+xml": [
        {
          url: `${siteUrl}/rss.xml`,
          title: "Granite Blog RSS Feed - The Lumbini Exports",
        },
      ],
    },
  },
  ...buildSocialMetadata({
    title: seoPages.home.title,
    description: seoPages.home.description,
    url: siteUrl,
    image: DEFAULT_OG_IMAGE,
  }),
  robots: isProduction
    ? {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
        googleBot: {
          index: true,
          follow: true,
          "max-video-preview": -1,
          "max-image-preview": "large",
          "max-snippet": -1,
        },
      }
    : {
        index: false,
        follow: false,
      },
  icons: {
    icon: [
      { url: "/brand/favicon.png", type: "image/png" },
      { url: "/favicon.png", type: "image/png" },
      { url: "/favicon.ico" },
    ],
    shortcut: "/brand/favicon.png",
    apple: "/apple-touch-icon.png",
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GSC_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_VERIFICATION
      ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_VERIFICATION }
      : undefined,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${cormorant.variable} ${dmSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-ivory text-obsidian font-sans selection:bg-gold/25 selection:text-obsidian relative">
        <Tags />
        <JsonLd data={getOrganizationJsonLd()} />

        {/* Accessible Skip to Content Link */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] bg-gold text-obsidian px-5 py-2.5 font-sans text-sm font-semibold tracking-wide rounded-sm shadow-2xl focus:outline-2 focus:outline-obsidian transition-transform"
        >
          Skip to content
        </a>

        {/* Global Persistent Header */}
        <Header />

        {/* Semantic Main Landmark */}
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 flex flex-col focus:outline-none"
        >
          {children}
        </main>

        {/* Global Charcoal Footer */}
        <Footer />

        {/* Floating WhatsApp CTA */}
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
