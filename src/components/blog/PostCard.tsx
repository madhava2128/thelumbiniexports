import React from "react";
import Link from "next/link";
import { SiteImage } from "@/components/ui";
import type { BlogPost } from "@/lib/blog";
import { PostMeta } from "./PostMeta";

export interface PostCardProps {
  post: BlogPost;
  variant?: "featured" | "list";
}

/**
 * Editorial post preview card defined once for `/blog`:
 * - `featured`: large asymmetric card with cover image on the left.
 * - `list`: clean horizontal editorial row for subsequent articles.
 * Each card exposes a single anchor link whose visible text is the article title.
 */
export function PostCard({ post, variant = "list" }: PostCardProps) {
  if (variant === "featured") {
    return (
      <article className="blog-card overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 overflow-hidden bg-obsidian aspect-[3/2] lg:aspect-auto lg:min-h-[320px]">
            <SiteImage
              imageKey={post.coverImage}
              alt={post.coverAlt}
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 text-xs font-sans font-semibold uppercase tracking-wider text-sage">
                <span className="w-4 h-px bg-gold shrink-0" aria-hidden="true" />
                Featured Guide
              </span>

              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-obsidian leading-tight tracking-tight">
                <Link
                  href={`/blog/${post.slug}`}
                  className="hover:text-gold-hover underline decoration-gold/40 underline-offset-4 hover:decoration-gold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold rounded-xs"
                >
                  {post.title}
                </Link>
              </h2>

              <p className="text-base text-stone-grey-text leading-relaxed">
                {post.description}
              </p>
            </div>

            <div className="pt-4 border-t border-stone/15">
              <PostMeta
                publishedAt={post.publishedAt}
                updatedAt={post.updatedAt}
                readingTimeText={post.readingTimeText}
              />
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="blog-card p-5 sm:p-6">
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
        <div className="sm:col-span-4 lg:col-span-3 overflow-hidden rounded-xs bg-obsidian aspect-[3/2]">
          <SiteImage
            imageKey={post.coverImage}
            alt={post.coverAlt}
            sizes="(max-width: 640px) 100vw, 240px"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="sm:col-span-8 lg:col-span-9 space-y-2.5 text-left">
          <h2 className="font-serif text-2xl font-semibold text-obsidian leading-snug tracking-tight">
            <Link
              href={`/blog/${post.slug}`}
              className="hover:text-gold-hover underline decoration-gold/35 underline-offset-4 hover:decoration-gold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold rounded-xs"
            >
              {post.title}
            </Link>
          </h2>

          <p className="text-base text-stone-grey-text leading-relaxed max-w-2xl">
            {post.description}
          </p>

          <PostMeta
            publishedAt={post.publishedAt}
            updatedAt={post.updatedAt}
            readingTimeText={post.readingTimeText}
            className="pt-1"
          />
        </div>
      </div>
    </article>
  );
}
