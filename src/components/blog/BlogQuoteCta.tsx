"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export interface BlogQuoteCtaProps {
  prefillStoneSlug?: string;
  prefillFinish?: string;
}

/**
 * Closing article CTA linking to `/get-quote` in raw HTML (preventing query-string
 * anchor crawl waste) while pre-filling matching stone/finish parameters when navigated.
 */
export function BlogQuoteCta({
  prefillStoneSlug,
  prefillFinish,
}: BlogQuoteCtaProps) {
  const router = useRouter();

  const buildTargetUrl = () => {
    const params = new URLSearchParams();
    if (prefillStoneSlug) {
      params.set("stone", prefillStoneSlug);
    }
    if (prefillFinish) {
      params.set("finish", prefillFinish);
    }
    const qs = params.toString();
    return qs ? `/get-quote?${qs}` : "/get-quote";
  };

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!prefillStoneSlug && !prefillFinish) {
      return;
    }
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    router.push(buildTargetUrl());
  };

  return (
    <Link
      href="/get-quote"
      onClick={handleClick}
      className="inline-flex items-center justify-center bg-gold text-obsidian font-semibold hover:bg-gold-hover shadow-sm transition-all duration-200 border border-gold-light/40 px-5 py-2.5 text-[14px] tracking-wide rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
    >
      Request a quote
    </Link>
  );
}
