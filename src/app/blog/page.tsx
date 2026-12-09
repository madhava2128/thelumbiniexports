import type { Metadata } from "next";
import Link from "next/link";
import {
  Container,
  Section,
  Heading,
  Eyebrow,
  Breadcrumbs,
  StrongText,
  Button,
} from "@/components/ui";
import { PostCard } from "@/components/blog";
import { JsonLd, getBlogListJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/lib/metadata";
import {
  BLOG_PAGE_SIZE,
  getBlogTotalPages,
  getPublishedBlogPosts,
} from "@/lib/blog";

export async function generateMetadata(): Promise<Metadata> {
  const published = getPublishedBlogPosts();
  if (published.length === 0) {
    return buildMetadata("blog", { index: false, follow: true });
  }
  return buildMetadata("blog");
}

export default function BlogIndexPage() {
  const allPublished = getPublishedBlogPosts();
  const totalPages = getBlogTotalPages(allPublished.length);
  const posts = allPublished.slice(0, BLOG_PAGE_SIZE);
  const [featuredPost, ...otherPosts] = posts;

  return (
    <div className="flex-1">
      <JsonLd data={getBlogListJsonLd(allPublished)} />

      {/* 1. Page Header Band (Charcoal) */}
      <Section
        background="charcoal"
        spacing="default"
        className="border-b border-gold/20 hero-gradient-subtle"
      >
        <Container>
          <div className="max-w-3xl space-y-4">
            <Breadcrumbs path="/blog" variant="onDark" className="mb-2" />

            <Eyebrow accent="gold" withLine>
              Technical Articles &amp; Guides
            </Eyebrow>
            <Heading variant="display" as="h1" className="text-ivory">
              Granite Blog
            </Heading>
            <p className="type-body text-ivory/80 text-lg sm:text-xl font-normal leading-relaxed">
              <StrongText text="Technical guides from **The Lumbini Exports** in **Hanamkonda, Telangana** covering **natural granite finishes**, slab formats, and export specifications." />
            </p>
          </div>
        </Container>
      </Section>

      {/* 2. Featured Article + Clean Editorial List (Ivory) */}
      <Section background="ivory" spacing="spacious">
        <Container>
          {posts.length === 0 ? (
            <div className="blog-card p-8 sm:p-10 max-w-3xl space-y-6">
              <div className="space-y-3">
                <span className="text-xs font-sans font-semibold uppercase tracking-wider text-sage block">
                  Granite Blog Status
                </span>
                <Heading variant="section" as="h2" className="text-obsidian text-2xl sm:text-3xl">
                  Articles are coming soon
                </Heading>
                <p className="type-body text-stone-grey-text leading-relaxed">
                  Technical notes from our processing facility at Elkathurthy Mandal in Hanamkonda will appear here once published, covering Lapotra and Flaming granite finishes, outdoor anti-skid applications, and slab ordering specifications across Tan Brown, Peacock Brown, Royal Blue, Safari Blue, and Honey Blue.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Button href="/collection" variant="secondary" size="md">
                  Browse Granite Collection
                </Button>
                <Button href="/granite-comparison" variant="secondary" size="md">
                  Compare Granite Formats
                </Button>
                <Button href="/get-quote" variant="primary" size="md">
                  Request a quote
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-10">
              {featuredPost && <PostCard post={featuredPost} variant="featured" />}

              {otherPosts.length > 0 && (
                <div className="space-y-5">
                  <div className="border-b border-stone/20 pb-3">
                    <Heading variant="section" as="h2" className="text-obsidian text-2xl sm:text-3xl">
                      Recent Granite Articles
                    </Heading>
                  </div>

                  <div className="space-y-5">
                    {otherPosts.map((post) => (
                      <PostCard key={post.slug} post={post} variant="list" />
                    ))}
                  </div>
                </div>
              )}

              {totalPages > 1 && (
                <nav
                  aria-label="Blog pagination"
                  className="pt-4 border-t border-stone/20 flex items-center justify-between gap-4 font-sans text-sm"
                >
                  <span className="text-stone-grey-text">
                    Page 1 of {totalPages}
                  </span>
                  <Link
                    href="/blog/page/2"
                    className="link-inline font-semibold"
                  >
                    View page 2 articles &rarr;
                  </Link>
                </nav>
              )}

              <div className="blog-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-1.5 max-w-xl">
                  <span className="text-xs font-sans font-semibold uppercase tracking-wider text-sage block">
                    Core Granite Resources
                  </span>
                  <p className="text-base text-obsidian leading-relaxed">
                    Browse our 7 natural granite options, compare slab formats, or submit dimensions directly to our Hanamkonda unit.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <Button href="/collection" variant="secondary" size="md">
                    Browse Granite Collection
                  </Button>
                  <Button href="/granite-comparison" variant="secondary" size="md">
                    Compare Granite Formats
                  </Button>
                  <Button href="/get-quote" variant="primary" size="md">
                    Request a quote
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Container>
      </Section>
    </div>
  );
}
