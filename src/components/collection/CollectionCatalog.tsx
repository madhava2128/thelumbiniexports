"use client";

import React, { useState } from "react";
import { Heading } from "@/components/ui/Heading";
import { StoneCard, type StoneCardItem } from "./StoneCard";
import { cn } from "@/lib/utils";

export type CollectionCategoryFilter = "all" | "colour" | "finish";

export interface CollectionCatalogProps {
  stones: StoneCardItem[];
  initialCategory?: CollectionCategoryFilter;
}

const TABS: { id: CollectionCategoryFilter; label: string }[] = [
  { id: "all", label: "All Granite" },
  { id: "colour", label: "Colours" },
  { id: "finish", label: "Finishes" },
];

/**
 * Interactive granite catalog island with client-side category filter tabs.
 * Server-renders all stones cleanly by default with zero query-string `<a href>` links.
 */
export function CollectionCatalog({
  stones,
  initialCategory = "all",
}: CollectionCatalogProps) {
  const [activeCategory, setActiveCategory] =
    useState<CollectionCategoryFilter>(initialCategory);

  const filteredStones =
    activeCategory === "colour"
      ? stones.filter((s) => s.category === "Colour")
      : activeCategory === "finish"
      ? stones.filter((s) => s.category === "Finish")
      : stones;

  return (
    <>
      {/* Category Filter Tabs (interactive buttons, no query-string anchor links) */}
      <div className="mb-10 sm:mb-12 flex items-center justify-center">
        <div
          role="tablist"
          aria-label="Granite categories"
          className="inline-flex p-1 rounded-sm bg-obsidian/5 border border-stone/20 gap-1"
        >
          {TABS.map((tab) => {
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                id={`collection-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="collection-tabpanel"
                onClick={() => setActiveCategory(tab.id)}
                className={cn(
                  "px-5 py-2.5 rounded-xs text-xs sm:text-sm font-sans font-medium transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-gold",
                  isActive
                    ? "bg-obsidian text-ivory shadow-xs"
                    : "text-stone-grey-text hover:text-obsidian hover:bg-stone/10"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stone Cards Grid: 4 cols wide desktop (1280px+), 3 cols laptop, 2 cols tablet, 1 col mobile */}
      <div
        id="collection-tabpanel"
        role="tabpanel"
        aria-labelledby={`collection-tab-${activeCategory}`}
      >
        {filteredStones.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8 max-w-7xl mx-auto">
            {filteredStones.map((stone, idx) => (
              <StoneCard key={stone.slug} stone={stone} priority={idx === 0} />
            ))}
          </div>
        ) : (
          <div className="max-w-md mx-auto text-center py-12 px-6 border border-stone/20 rounded-xs bg-ivory-surface space-y-4">
            <Heading variant="product" as="h3" className="text-obsidian">
              No items found
            </Heading>
            <p className="type-body text-stone-grey-text text-sm">
              No stone varieties match the selected category.
            </p>
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className="inline-flex items-center justify-center px-5 py-2.5 text-xs font-sans font-semibold uppercase tracking-wider rounded-xs bg-obsidian text-ivory hover:bg-obsidian/90 transition-colors cursor-pointer"
            >
              View All Granite
            </button>
          </div>
        )}
      </div>
    </>
  );
}
