import React from "react";
import Link from "next/link";
import { SiteImage } from "@/components/ui";
import type { BlogPost } from "@/lib/blog";
import { formatBlogDate } from "./PostMeta";

export interface PostCardProps {
  post: BlogPost;
  priority?: boolean;
}

/**
 * Uniform editorial grid card for `/blog` and `/blog/page/[page]`:
 * - 16:9 image on top using `SiteImage` (`width`, `height`, responsive `sizes`)
 * - `<time datetime="YYYY-MM-DD">` publication date
 * - Plain-text `<h2>` wrapped in a single stretched `<Link>` covering the card
 * - 3-line clamped description; zero shadows, scale transforms, gradients, or icons
 */
export function PostCard({ post, priority = false }: PostCardProps) {
  return (
    <article className="relative h-full flex flex-col overflow-hidden rounded-xs bg-ivory-surface border border-stone/20 transition-colors duration-200 hover:border-gold/60 has-[a:focus-visible]:border-gold">
      <div className="aspect-video w-full overflow-hidden bg-obsidian">
        <SiteImage
          imageKey={post.coverImage}
          alt={post.coverAlt}
          priority={priority}
          sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
          className="aspect-video w-full h-full object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-5 sm:p-6">
        <time dateTime={post.publishedAt} className="blog-meta-label">
          {formatBlogDate(post.publishedAt)}
        </time>

        <Link
          href={`/blog/${post.slug}`}
          className="text-obsidian hover:text-gold-hover transition-colors after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold rounded-xs"
        >
          <h2 className="font-serif text-xl sm:text-2xl font-semibold leading-snug tracking-tight line-clamp-3">
            {post.title}
          </h2>
        </Link>

        <p className="text-sm sm:text-base text-stone-grey-text leading-relaxed line-clamp-3">
          {post.description}
        </p>
      </div>
    </article>
  );
}
