import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Container,
  Section,
  Heading,
  Eyebrow,
  Breadcrumbs,
  StrongText,
} from "@/components/ui";
import { PostCard } from "@/components/blog";
import { buildCustomMetadata, SITE_BRAND_NAME } from "@/lib/metadata";
import { getProductionWwwHost, toAbsoluteUrl } from "@/lib/routes";
import {
  BLOG_PAGE_SIZE,
  getBlogTotalPages,
  getPublishedBlogPosts,
} from "@/lib/blog";

interface BlogArchivePageProps {
  params: Promise<{ page: string }>;
}

export async function generateStaticParams() {
  const totalPages = getBlogTotalPages(getPublishedBlogPosts().length);
  if (totalPages <= 1) {
    return [];
  }
  return Array.from({ length: totalPages - 1 }, (_, i) => ({
    page: String(i + 2),
  }));
}

export async function generateMetadata({
  params,
}: BlogArchivePageProps): Promise<Metadata> {
  const { page } = await params;
  const pageNum = Number(page);
  const allPublished = getPublishedBlogPosts();
  const totalPages = getBlogTotalPages(allPublished.length);

  if (
    !Number.isInteger(pageNum) ||
    pageNum < 2 ||
    totalPages <= 1 ||
    pageNum > totalPages
  ) {
    notFound();
  }

  const baseUrl = getProductionWwwHost();
  const canonicalUrl = toAbsoluteUrl(`/blog/page/${pageNum}`, baseUrl);
  const title = `Granite Blog Archive — Page ${pageNum}`;

  return buildCustomMetadata({
    title,
    description: `Page ${pageNum} of technical granite guides and export insights from ${SITE_BRAND_NAME} in Hanamkonda, Telangana.`,
    fullTitle: `${title} | ${SITE_BRAND_NAME}`,
    canonicalUrl,
    ogUrl: canonicalUrl,
    pageKeyForOgImage: "blog",
  });
}

export default async function BlogArchivePage({ params }: BlogArchivePageProps) {
  const { page } = await params;
  const pageNum = Number(page);
  const allPublished = getPublishedBlogPosts();
  const totalPages = getBlogTotalPages(allPublished.length);

  if (
    !Number.isInteger(pageNum) ||
    pageNum < 2 ||
    totalPages <= 1 ||
    pageNum > totalPages
  ) {
    notFound();
  }

  const start = (pageNum - 1) * BLOG_PAGE_SIZE;
  const posts = allPublished.slice(start, start + BLOG_PAGE_SIZE);

  return (
    <div className="flex-1">
      <Section
        background="charcoal"
        spacing="default"
        className="border-b border-gold/20 hero-gradient-subtle"
      >
        <Container>
          <div className="max-w-3xl space-y-4">
            <Breadcrumbs path="/blog" variant="onDark" className="mb-2" />
            <Eyebrow accent="gold" withLine>
              Article Archive — Page {pageNum}
            </Eyebrow>
            <Heading variant="display" as="h1" className="text-ivory">
              Granite Blog Archive (Page {pageNum})
            </Heading>
            <p className="type-body text-ivory/80 text-lg leading-relaxed">
              <StrongText text="Continued **technical granite articles** from **The Lumbini Exports** in Hanamkonda, Telangana." />
            </p>
          </div>
        </Container>
      </Section>

      <Section background="ivory" spacing="spacious">
        <Container>
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {posts.map((post, index) => (
                <PostCard key={post.slug} post={post} priority={index === 0} />
              ))}
            </div>

            <nav
              aria-label="Blog archive pagination"
              className="pt-4 border-t border-stone/20 flex items-center justify-between gap-4 font-sans text-sm"
            >
              <Link
                href={pageNum === 2 ? "/blog" : `/blog/page/${pageNum - 1}`}
                className="link-inline font-semibold"
              >
                &larr; {pageNum === 2 ? "Back to Granite Blog" : `Previous page (${pageNum - 1})`}
              </Link>
              <span className="text-stone-grey-text">
                Page {pageNum} of {totalPages}
              </span>
              {pageNum < totalPages ? (
                <Link
                  href={`/blog/page/${pageNum + 1}`}
                  className="link-inline font-semibold"
                >
                  Next page ({pageNum + 1}) &rarr;
                </Link>
              ) : (
                <span />
              )}
            </nav>
          </div>
        </Container>
      </Section>
    </div>
  );
}
