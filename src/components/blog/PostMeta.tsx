import React from "react";
import { Calendar, Clock, Building2 } from "@/components/icons";
import { siteConfig } from "@/content/site";

export interface PostMetaProps {
  publishedAt: string;
  updatedAt?: string;
  readingTimeText: string;
  className?: string;
}

export function formatBlogDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(utcDate);
}

/**
 * Displays article publication date, optional update date, reading time, and publisher.
 * Uses `--stone-grey-text` for >= 4.5:1 AA contrast on Ivory and gold for small icons only.
 */
export function PostMeta({
  publishedAt,
  updatedAt,
  readingTimeText,
  className = "",
}: PostMetaProps) {
  return (
    <dl
      className={`blog-meta-label flex flex-wrap items-center gap-x-5 gap-y-2 ${className}`.trim()}
    >
      <div className="inline-flex items-center gap-1.5">
        <dt className="sr-only">Published</dt>
        <dd className="inline-flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-gold shrink-0" aria-hidden="true" />
          <time dateTime={publishedAt}>{formatBlogDate(publishedAt)}</time>
        </dd>
      </div>

      {updatedAt && updatedAt !== publishedAt && (
        <div className="inline-flex items-center gap-1.5">
          <dt className="sr-only">Updated</dt>
          <dd className="inline-flex items-center gap-1.5">
            <span className="h-1 w-1 rounded-full bg-gold shrink-0" aria-hidden="true" />
            <span>
              Updated <time dateTime={updatedAt}>{formatBlogDate(updatedAt)}</time>
            </span>
          </dd>
        </div>
      )}

      <div className="inline-flex items-center gap-1.5">
        <dt className="sr-only">Reading time</dt>
        <dd className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-gold shrink-0" aria-hidden="true" />
          <span>{readingTimeText}</span>
        </dd>
      </div>

      <div className="inline-flex items-center gap-1.5">
        <dt className="sr-only">Author</dt>
        <dd className="inline-flex items-center gap-1.5">
          <Building2 className="h-3.5 w-3.5 text-gold shrink-0" aria-hidden="true" />
          <span>{siteConfig.name}</span>
        </dd>
      </div>
    </dl>
  );
}
