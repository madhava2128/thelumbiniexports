import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { imageSlots, type ImageSlot, type ImageSlotKey } from "@/content/images";

export type NonEmptyAlt<T extends string = string> = T extends "" ? never : T;

export interface SiteImageProps<TAlt extends string = string> {
  imageKey: ImageSlotKey;
  alt: NonEmptyAlt<TAlt>;
  className?: string;
  priority?: boolean;
  sizes?: string;
  fill?: boolean;
}

const aspectClasses: Record<string, string> = {
  "16:9": "aspect-[16/9]",
  "4:3": "aspect-[4/3]",
  "3:2": "aspect-[3/2]",
  "1:1": "aspect-square",
  "21:9": "aspect-[21/9]",
};

const objectPositionClasses: Record<string, string> = {
  "center center": "object-center",
  "center 70%": "object-[center_70%]",
};


/**
 * SiteImage component for The Lumbini Exports.
 *
 * Renders an optimized Next.js Image when an asset exists in `images.ts`.
 * Requires a non-empty `alt` string; renders nothing if a slot has no configured image.
 */
export function SiteImage<TAlt extends string = string>({
  imageKey,
  alt,
  className,
  priority = false,
  sizes,
  fill = false,
}: SiteImageProps<TAlt>) {
  const slot: ImageSlot | undefined = imageSlots[imageKey];
  const resolvedAlt = typeof alt === "string" ? alt.trim() : "";

  if (!slot || !slot.src || !resolvedAlt) {
    return null;
  }

  const aspectClass = aspectClasses[slot.aspectRatio] || "aspect-[3/2]";
  const objectPositionClass =
    (slot.objectPosition && objectPositionClasses[slot.objectPosition]) ||
    "object-center";

  if (fill) {
    return (
      <div className={cn("relative overflow-hidden", className)}>
        <Image
          src={slot.src}
          alt={resolvedAlt}
          fill
          sizes={sizes || "100vw"}
          preload={priority}
          className={cn("object-cover", objectPositionClass)}
        />
      </div>
    );
  }

  return (
    <Image
      src={slot.src}
      alt={resolvedAlt}
      width={slot.recommendedWidth}
      height={slot.recommendedHeight}
      preload={priority}
      sizes={sizes || "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"}
      className={cn(
        "h-auto w-full object-cover",
        aspectClass,
        objectPositionClass,
        className
      )}
    />
  );
}
