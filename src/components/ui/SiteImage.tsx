import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { imageSlots, type ImageSlot, type ImageSlotKey } from "@/content/images";

export type NonEmptyAlt<T extends string = string> = T extends "" ? never : T;

interface SiteImageBaseProps<TAlt extends string = string> {
  alt: NonEmptyAlt<TAlt>;
  className?: string;
  priority?: boolean;
  sizes?: string;
  fill?: boolean;
}

export type SiteImageProps<TAlt extends string = string> =
  | (SiteImageBaseProps<TAlt> & {
      imageKey: ImageSlotKey;
      src?: never;
      width?: never;
      height?: never;
    })
  | (SiteImageBaseProps<TAlt> & {
      imageKey?: never;
      src: string;
      width: number;
      height: number;
    });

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
 * Renders an optimized Next.js Image from either a registered `imageKey` or direct
 * `src`/`width`/`height` dimensions. Requires a non-empty `alt` string.
 */
export function SiteImage<TAlt extends string = string>(
  props: SiteImageProps<TAlt>
) {
  const { alt, className, priority = false, sizes, fill = false } = props;
  const resolvedAlt = typeof alt === "string" ? alt.trim() : "";

  let resolvedSrc: string | null = null;
  let resolvedWidth = 1200;
  let resolvedHeight = 800;
  let aspectClass = "aspect-[3/2]";
  let objectPositionClass = "object-center";

  if ("imageKey" in props && props.imageKey) {
    const slot: ImageSlot | undefined = imageSlots[props.imageKey];
    if (!slot || !slot.src) return null;
    resolvedSrc = slot.src;
    resolvedWidth = slot.recommendedWidth;
    resolvedHeight = slot.recommendedHeight;
    aspectClass = aspectClasses[slot.aspectRatio] || "aspect-[3/2]";
    objectPositionClass =
      (slot.objectPosition && objectPositionClasses[slot.objectPosition]) ||
      "object-center";
  } else if ("src" in props && props.src) {
    resolvedSrc = props.src;
    resolvedWidth = props.width;
    resolvedHeight = props.height;
    aspectClass = "";
  }

  if (!resolvedSrc || !resolvedAlt) {
    return null;
  }

  if (fill) {
    return (
      <div className={cn("relative overflow-hidden", className)}>
        <Image
          src={resolvedSrc}
          alt={resolvedAlt}
          fill
          sizes={sizes || "100vw"}
          preload={priority}
          fetchPriority={priority ? "high" : undefined}
          className={cn("object-cover", objectPositionClass)}
        />
      </div>
    );
  }

  return (
    <Image
      src={resolvedSrc}
      alt={resolvedAlt}
      width={resolvedWidth}
      height={resolvedHeight}
      preload={priority}
      fetchPriority={priority ? "high" : undefined}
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
