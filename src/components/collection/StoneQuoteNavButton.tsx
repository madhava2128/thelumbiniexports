"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

export interface StoneQuoteNavButtonProps {
  stoneSlug: string;
  stoneName: string;
  className?: string;
}

/**
 * Client-side navigation button for pre-filling /get-quote from a stone detail page
 * without emitting parameterized `/get-quote?stone=...` anchor links in raw HTML.
 */
export function StoneQuoteNavButton({
  stoneSlug,
  stoneName,
  className,
}: StoneQuoteNavButtonProps) {
  const router = useRouter();

  const handleClick = () => {
    const params = new URLSearchParams({
      stone: stoneSlug,
      stoneName,
    });
    router.push(`/get-quote?${params.toString()}`);
  };

  return (
    <Button
      type="button"
      onClick={handleClick}
      variant="primary"
      size="lg"
      className={className}
    >
      Request a Quote
    </Button>
  );
}
