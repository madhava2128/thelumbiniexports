import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import rehypeSlug from "rehype-slug";
import {
  Container,
  Section,
  Heading,
  SiteImage,
  Breadcrumbs,
} from "@/components/ui";
import {
  AnswerBlock,
  Callout,
  PostMeta,
  PostTable,
  RelatedLinks,
} from "@/components/blog";
import { JsonLd, getBlogPostingJsonLd } from "@/components/seo/JsonLd";
import { buildBlogPostMetadata } from "@/lib/metadata";
import {
  getPublishedBlogPostBySlug,
  getPublishedBlogPosts,
} from "@/lib/blog";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

const mdxComponents = {
  Callout,
  PostTable,
  RelatedLinks,
  SiteImage,
  a: ({ href, children, ...props }: React.ComponentPropsWithoutRef<"a">) => {
    const isExternal =
      typeof href === "string" &&
      /^https?:\/\//i.test(href) &&
      !href.startsWith("https://www.thelumbiniexports.in");
    if (isExternal) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
          {children}
        </a>
      );
    }
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  },
};

export async function generateStaticParams() {
  return getPublishedBlogPosts().map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPublishedBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return buildBlogPostMetadata(post);
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getPublishedBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <div className="flex-1">
      <JsonLd data={getBlogPostingJsonLd(post)} />

      {/* Editorial Ivory Section clearing the fixed header and allowing sticky desktop TOC */}
      <Section
        background="ivory"
        spacing="none"
        className="overflow-visible pt-28 sm:pt-36 pb-16 sm:pb-24"
      >
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Main Single Readable Column (~68ch): DOM order strictly 1 through 8 */}
            <article
              className={
                post.headings.length > 0
                  ? "lg:col-span-8 space-y-7"
                  : "lg:col-span-10 lg:col-start-2 space-y-7"
              }
            >
              {/* 1. Breadcrumbs */}
              <Breadcrumbs path={`/blog/${post.slug}`} variant="onLight" />

              {/* 2. H1 (plain text) */}
              <div className="max-w-[68ch] space-y-4">
                <Heading variant="display" as="h1" className="text-obsidian leading-tight">
                  {post.title}
                </Heading>
                <p className="type-body text-stone-grey-text text-lg leading-relaxed">
                  {post.description}
                </p>

                {/* 3. PostMeta */}
                <div className="pt-2 border-t border-stone/20">
                  <PostMeta
                    publishedAt={post.publishedAt}
                    updatedAt={post.updatedAt}
                    readingTimeText={post.readingTimeText}
                  />
                </div>
              </div>

              {/* 4. AnswerBlock (ivory-darker tint, gold left border, single paragraph before first H2) */}
              <div className="max-w-[68ch]">
                <AnswerBlock answer={post.answerBlock} />
              </div>

              {/* 5. Cover Image inside <figure> with <figcaption> as last child */}
              <figure className="max-w-[68ch] space-y-2.5">
                <div className="overflow-hidden rounded-xs border border-stone/20 bg-obsidian aspect-[16/9]">
                  <SiteImage
                    imageKey={post.coverImage}
                    alt={post.coverAlt}
                    priority
                    sizes="(max-width: 1024px) 100vw, 760px"
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="blog-meta-label">
                  {post.coverAlt}
                </figcaption>
              </figure>

              {/* Mobile collapsible contents list before body sections */}
              {post.headings.length > 0 && (
                <div className="lg:hidden blog-card p-4 max-w-[68ch]">
                  <details className="text-sm font-sans">
                    <summary className="font-semibold text-obsidian uppercase tracking-wider text-xs cursor-pointer">
                      Article Contents ({post.headings.length})
                    </summary>
                    <nav aria-label="Mobile article contents">
                      <ul className="mt-3 space-y-2 pt-2 border-t border-stone/15">
                        {post.headings.map((heading) => (
                          <li
                            key={heading.id}
                            className={heading.level === 3 ? "pl-3" : undefined}
                          >
                            <a
                              href={`#${heading.id}`}
                              className="text-stone-grey-text hover:text-obsidian block py-0.5"
                            >
                              {heading.text}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </nav>
                  </details>
                </div>
              )}

              {/* 6. MDX Body (H2/H3, Callout, PostTable, RelatedLinks, lists, SiteImage) */}
              <div className="blog-prose">
                <MDXRemote
                  source={post.body}
                  options={{
                    mdxOptions: {
                      rehypePlugins: [rehypeSlug],
                    },
                  }}
                  components={mdxComponents}
                />
              </div>

              {/* 7. Related varieties & 8. Closing "Request a quote" CTA */}
              <div className="max-w-[68ch] pt-4">
                <RelatedLinks
                  canonicalTopicPage={post.canonicalTopicPage}
                  relatedStoneSlugs={post.relatedStones}
                />
              </div>
            </article>

            {/* Slim Sticky Contents List on Wide Screens */}
            {post.headings.length > 0 && (
              <aside className="lg:col-span-4 lg:sticky lg:top-28 hidden lg:block">
                <div className="blog-card p-5 space-y-4">
                  <span className="text-xs font-sans font-semibold uppercase tracking-wider text-sage block">
                    Article Contents
                  </span>
                  <nav aria-label="Article table of contents">
                    <ul className="space-y-2 text-sm font-sans">
                      {post.headings.map((heading) => (
                        <li
                          key={heading.id}
                          className={heading.level === 3 ? "pl-3" : undefined}
                        >
                          <a
                            href={`#${heading.id}`}
                            className="block text-stone-grey-text hover:text-obsidian border-l-2 border-transparent hover:border-gold pl-3 py-1 transition-colors"
                          >
                            {heading.text}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </div>
              </aside>
            )}
          </div>
        </Container>
      </Section>
    </div>
  );
}
