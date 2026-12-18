import React from "react";
import Link from "next/link";
import { Heading } from "@/components/ui/Heading";
import { SiteImage } from "@/components/ui/SiteImage";
import { type StoneCategory } from "@/content/stones";
import { imageSlots, type ImageSlotKey } from "@/content/images";

export interface StoneCardItem {
  slug: string;
  name: string;
  category: StoneCategory;
  shortDescription: string;
  mainImageKey: ImageSlotKey;
}

export interface StoneCardProps {
  stone: StoneCardItem;
  priority?: boolean;
}

export function StoneCard({ stone, priority = false }: StoneCardProps) {
  const linkLabel =
    stone.category === "Finish"
      ? `View ${stone.name} Granite Finish details`
      : `View ${stone.name} Granite details`;

  return (
    <article className="group stone-card">
      <div>
        {/* Real Stone Photo Container (3:2) */}
        <div className="overflow-hidden bg-obsidian aspect-[3/2]">
          <SiteImage
            imageKey={stone.mainImageKey}
            alt={imageSlots[stone.mainImageKey].alt}
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
            className="stone-card-img"
          />
        </div>

        {/* Stone Details */}
        <div className="p-6 sm:p-7 space-y-3">
          <div className="flex items-center justify-between">
            <span className="type-label text-[11px] text-sage font-semibold tracking-wider uppercase block">
              {stone.category}
            </span>
            <span className="text-[11px] font-mono text-stone">
              Granite
            </span>
          </div>

          {/* Stone Name in DM Sans at Product Heading Size */}
          <Heading
            variant="product"
            as="h3"
            className="text-obsidian group-hover:text-gold-hover transition-colors"
          >
            {stone.name}
          </Heading>

          {/* Two-Line Plain-English Description */}
          <p className="type-body text-stone-grey-text text-sm sm:text-base line-clamp-2 leading-relaxed">
            {stone.shortDescription}
          </p>
        </div>
      </div>

      {/* Card Action Link: whole card clickable via stretched pseudo-element */}
      <div className="stone-card-footer">
        <Link
          href={`/collection/${stone.slug}`}
          className="stone-card-link"
        >
          {linkLabel}
        </Link>
        <span className="stone-card-arrow" aria-hidden="true">
          &rarr;
        </span>
      </div>
    </article>
  );
}
