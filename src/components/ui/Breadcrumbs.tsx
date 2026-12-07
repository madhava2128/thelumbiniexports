import React from "react";
import Link from "next/link";
import { getBreadcrumbs } from "@/lib/routes";
import { JsonLd, getBreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { cn } from "@/lib/utils";

export interface BreadcrumbsProps {
  path: string;
  variant?: "onDark" | "onLight";
  className?: string;
}

/**
 * Server-rendered Breadcrumbs component driven by `getBreadcrumbs(path)` in `src/lib/routes.ts`.
 * Emits both the visible `<nav aria-label="Breadcrumb"><ol>` trail and its exact `BreadcrumbList` JSON-LD.
 * Separators are CSS-drawn gold chevrons hidden from screen readers (`aria-hidden="true"`), with no text characters.
 */
export function Breadcrumbs({
  path,
  variant = "onDark",
  className,
}: BreadcrumbsProps) {
  const items = getBreadcrumbs(path);

  if (items.length === 0) {
    return null;
  }

  const isLight = variant === "onLight";

  return (
    <>
      <JsonLd data={getBreadcrumbJsonLd(items)} />
      <nav
        aria-label="Breadcrumb"
        className={cn("font-sans text-[13px] sm:text-sm leading-snug", className)}
      >
        <ol className="flex flex-wrap items-center gap-y-1.5">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;

            return (
              <li key={item.path} className="inline-flex items-center">
                {index > 0 && (
                  <span
                    aria-hidden="true"
                    className="mx-2 inline-block h-1.5 w-1.5 rotate-45 border-t-[1.5px] border-r-[1.5px] border-gold shrink-0"
                  />
                )}

                {isLast ? (
                  <span
                    aria-current="page"
                    className={cn(
                      "font-semibold",
                      isLight ? "text-obsidian" : "text-ivory"
                    )}
                  >
                    {item.name}
                  </span>
                ) : (
                  <Link
                    href={item.path}
                    className={cn(
                      "transition-colors underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-2 rounded-xs",
                      isLight
                        ? "text-stone-grey-text hover:text-obsidian focus-visible:text-obsidian"
                        : "text-ivory/85 hover:text-ivory focus-visible:text-ivory"
                    )}
                  >
                    {item.path === "/" ? (
                      <>
                        Home<span className="sr-only"> page of The Lumbini Exports</span>
                      </>
                    ) : (
                      item.name
                    )}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
