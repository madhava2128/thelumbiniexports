import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import { stones } from "@/content/stones";
import { imageSlots, type ImageSlotKey } from "@/content/images";
import { getCorePublicRoutes } from "@/lib/core-routes";

export const BLOG_CONTENT_DIR = path.join(process.cwd(), "content", "blog");
export const BLOG_PAGE_SIZE = 12;

export interface BlogHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

/**
 * Validated blog article returned to Server Components, metadata helpers,
 * sitemap, and RSS builders. Deliberately excludes `reviewNotes` so internal
 * editorial notes can never leak into rendered HTML, JSON-LD, RSC props, or RSS.
 */
export interface BlogPost {
  title: string;
  seoTitle?: string;
  slug: string;
  description: string;
  answerBlock: string;
  primaryQuery: string;
  canonicalTopicPage: string;
  publishedAt: string;
  updatedAt?: string;
  status: "draft" | "published";
  coverImage: ImageSlotKey;
  coverAlt: string;
  relatedStones: string[];
  readingTimeMinutes: number;
  readingTimeText: string;
  headings: BlogHeading[];
  body: string;
  sourceFile: string;
}

export interface RawBlogAuditRecord {
  post: BlogPost;
  reviewNotes?: string;
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const FORBIDDEN_TERMS_RE =
  /\b(?:Client confirmation pending|marble|basalt|Imperial|Lorem ipsum|TODO|TBC)\b/i;

function isValidCalendarDate(dateStr: string): boolean {
  const m = dateStr.match(ISO_DATE_RE);
  if (!m) return false;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() + 1 === month &&
    dt.getUTCDate() === day
  );
}

function normalizeDateField(raw: unknown): unknown {
  if (raw instanceof Date) {
    if (Number.isNaN(raw.getTime())) return "";
    return raw.toISOString().slice(0, 10);
  }
  return typeof raw === "string" ? raw.trim() : raw;
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function estimateReadingTime(mdxBody: string): {
  minutes: number;
  text: string;
} {
  const plain = mdxBody
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`*_#>-]/g, " ");
  const words = countWords(plain);
  const minutes = Math.max(1, Math.ceil(words / 200));
  return { minutes, text: `${minutes} min read` };
}

/**
 * Generates GitHub-slugger-compatible heading IDs matching `rehype-slug`.
 */
function slugifyHeadingFactory() {
  const seen = new Map<string, number>();
  return (rawText: string): string => {
    const base = rawText
      .toLowerCase()
      .trim()
      .replace(/[^\p{L}\p{N}\s_-]/gu, "")
      .replace(/\s+/g, "-");
    const count = seen.get(base) || 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  };
}

function extractHeadings(mdxBody: string): BlogHeading[] {
  const stripped = mdxBody.replace(/```[\s\S]*?```/g, "");
  const headings: BlogHeading[] = [];
  const nextSlug = slugifyHeadingFactory();

  for (const line of stripped.split(/\r?\n/)) {
    const match = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (!match) continue;
    const level = match[1].length;
    const rawText = match[2]
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[`*_]/g, "")
      .trim();
    if (!rawText) continue;
    const id = nextSlug(rawText);
    if (level === 2 || level === 3) {
      headings.push({ id, text: rawText, level });
    }
  }
  return headings;
}

function getValidStoneSlugSet(): Set<string> {
  return new Set(stones.map((s) => s.slug));
}

function getValidTopicRouteSet(): Set<string> {
  return new Set(
    getCorePublicRoutes()
      .filter((route) => route.path !== "/blog")
      .map((route) => route.path)
  );
}

const imageSlotKeys = new Set(Object.keys(imageSlots));

function buildFrontmatterSchema(expectedSlug: string, fileName: string) {
  const validStoneSlugs = getValidStoneSlugSet();
  const validTopicRoutes = getValidTopicRouteSet();

  const dateSchema = z
    .string()
    .refine(isValidCalendarDate, {
      message: "must be a valid YYYY-MM-DD calendar date",
    });

  return z
    .object({
      title: z
        .string()
        .trim()
        .min(18, "must be at least 18 characters")
        .max(70, "must be <= 70 characters"),
      seoTitle: z
        .string()
        .trim()
        .min(18, "must be at least 18 characters")
        .max(60, 'must be <= 60 characters including " | The Lumbini Exports"')
        .refine((val) => val.endsWith(" | The Lumbini Exports"), {
          message: 'must include " | The Lumbini Exports" suffix and stay <= 60 characters total',
        })
        .optional(),
      slug: z
        .string()
        .trim()
        .regex(SLUG_RE, "must be lowercase alphanumeric hyphenated")
        .refine((val) => val === expectedSlug, {
          message: `must match filename slug "${expectedSlug}"`,
        }),
      description: z
        .string()
        .trim()
        .min(120, "must be between 120 and 155 characters")
        .max(155, "must be between 120 and 155 characters"),
      answerBlock: z
        .string()
        .trim()
        .refine(
          (val) => {
            const wc = countWords(val);
            return wc >= 40 && wc <= 60;
          },
          {
            message: "must be between 40 and 60 words",
          }
        ),
      primaryQuery: z
        .string()
        .trim()
        .min(3, "must specify the single primary query family"),
      canonicalTopicPage: z
        .string()
        .trim()
        .refine((val) => validTopicRoutes.has(val), {
          message:
            "must match an existing non-blog canonical route defined in routes.ts",
        }),
      publishedAt: dateSchema,
      updatedAt: dateSchema.optional(),
      status: z.enum(["draft", "published"]),
      coverImage: z
        .string()
        .trim()
        .refine(
          (val) => {
            if (!imageSlotKeys.has(val)) return false;
            const slot = imageSlots[val as ImageSlotKey];
            return Boolean(slot && slot.src);
          },
          {
            message:
              "must be a valid ImageSlot key from src/content/images.ts with an existing image src",
          }
        ),
      coverAlt: z
        .string()
        .trim()
        .min(10, "must be descriptive (at least 10 characters)"),
      relatedStones: z
        .array(z.string().trim())
        .default([])
        .refine(
          (arr) => arr.every((slug) => validStoneSlugs.has(slug)),
          {
            message: "contains an unknown stone slug not found in src/content/stones.ts",
          }
        ),
      reviewNotes: z.string().trim().optional(),
    })
    .superRefine((data, ctx) => {
      if (!data.seoTitle && data.title.length > 45) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["title"],
          message: `(${fileName}) must be <= 45 characters when seoTitle is omitted so "<title> | The Lumbini Exports" stays within ~60 chars`,
        });
      }
      if (data.updatedAt && data.updatedAt < data.publishedAt) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["updatedAt"],
          message: `(${fileName}) updatedAt (${data.updatedAt}) cannot be earlier than publishedAt (${data.publishedAt})`,
        });
      }
    });
}

function assertBodySafetyAndLinks(
  post: BlogPost,
  publishedSlugs: Set<string>,
  validTopicRoutes: Set<string>
) {
  const fileLabel = `content/blog/${post.sourceFile}`;
  const cleanBody = post.body.replace(/```[\s\S]*?```/g, "");

  // 1. Only H2 and H3 headings are allowed in MDX body (single page H1 comes from frontmatter title)
  for (const line of cleanBody.split(/\r?\n/)) {
    if (/^#\s+/.test(line)) {
      throw new Error(
        `[${fileLabel}] field "body": markdown H1 ("# ...") is not allowed inside article body; use "##" or "###".`
      );
    }
    if (/^#{4,6}\s+/.test(line)) {
      throw new Error(
        `[${fileLabel}] field "body": headings deeper than "###" (H4-H6) are not allowed in article body; use H2/H3 only.`
      );
    }
  }

  // 2. Disallow forbidden terms & http:// links
  const forbiddenMatch =
    post.title.match(FORBIDDEN_TERMS_RE) ||
    post.description.match(FORBIDDEN_TERMS_RE) ||
    post.answerBlock.match(FORBIDDEN_TERMS_RE) ||
    cleanBody.match(FORBIDDEN_TERMS_RE);
  if (forbiddenMatch) {
    throw new Error(
      `[${fileLabel}] forbidden phrase "${forbiddenMatch[0]}" found; keep copy strictly granite-only and factual.`
    );
  }

  if (/http:\/\/(?!localhost\b)/i.test(cleanBody)) {
    throw new Error(
      `[${fileLabel}] field "body": insecure "http://" link found; use "https://" only.`
    );
  }

  // 3. No raw HTML blocks/tags or unapproved JSX components; only Callout, PostTable, RelatedLinks, SiteImage allowed
  const ALLOWED_MDX_TAGS = new Set([
    "Callout",
    "PostTable",
    "RelatedLinks",
    "SiteImage",
  ]);
  for (const m of cleanBody.matchAll(/<\/?([A-Za-z][A-Za-z0-9]*)\b([^>]*)>/g)) {
    const tagName = m[1];
    const attrs = m[2] || "";
    if (!ALLOWED_MDX_TAGS.has(tagName)) {
      throw new Error(
        `[${fileLabel}] field "body": raw HTML or unsupported tag <${tagName}> is not allowed; allowed components are Callout, PostTable, RelatedLinks, and SiteImage.`
      );
    }
    if (/\bstyle\s*=/.test(attrs)) {
      throw new Error(
        `[${fileLabel}] field "body": inline style attributes are forbidden.`
      );
    }
    if (tagName === "PostTable" && !m[0].startsWith("</")) {
      const capMatch = attrs.match(/\bcaption\s*=\s*(?:"([^"]+)"|'([^']+)')/);
      if (!capMatch || !(capMatch[1] || capMatch[2] || "").trim()) {
        throw new Error(
          `[${fileLabel}] field "body": <PostTable> must include a non-empty caption attribute.`
        );
      }
    }
    if (tagName === "SiteImage" && !m[0].startsWith("</")) {
      const keyMatch = attrs.match(/\bimageKey\s*=\s*(?:"([^"]+)"|'([^']+)')/);
      const slotKey = keyMatch?.[1] || keyMatch?.[2] || "";
      if (!slotKey || !imageSlotKeys.has(slotKey) || !imageSlots[slotKey as ImageSlotKey]?.src) {
        throw new Error(
          `[${fileLabel}] field "body": <SiteImage> imageKey "${slotKey}" must be a valid key with src from src/content/images.ts.`
        );
      }
      const altMatch = attrs.match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/);
      const resolvedAlt = (altMatch ? altMatch[1] ?? altMatch[2] : imageSlots[slotKey as ImageSlotKey]?.alt || "").trim();
      if (!resolvedAlt) {
        throw new Error(
          `[${fileLabel}] field "body": <SiteImage> requires non-empty alt text.`
        );
      }
      if (resolvedAlt.toLowerCase() === post.coverAlt.toLowerCase()) {
        throw new Error(
          `[${fileLabel}] field "body": <SiteImage> alt text must be unique from coverAlt.`
        );
      }
    }
  }

  // Body markdown images must also have non-empty alt text and local existence
  for (const m of cleanBody.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)) {
    const alt = m[1].trim();
    const src = m[2].trim();
    if (!alt) {
      throw new Error(
        `[${fileLabel}] field "body": markdown image "${src}" is missing alt text.`
      );
    }
    if (alt.toLowerCase() === post.coverAlt.toLowerCase()) {
      throw new Error(
        `[${fileLabel}] field "body": image alt text "${alt}" duplicates coverAlt.`
      );
    }
  }

  if (/\bstyle\s*=\s*["'{]/i.test(cleanBody)) {
    throw new Error(
      `[${fileLabel}] field "body": inline style attributes are forbidden.`
    );
  }

  // 4. Internal links validation (2+ words, max 2 identical anchors to same URL, valid target)
  const headingIds = new Set(post.headings.map((h) => h.id));
  const rawLinks = [...cleanBody.matchAll(/(?<!!)\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)].map(
    (m) => ({ text: m[1].replace(/[`*_]/g, "").trim(), href: m[2] })
  );

  const validStaticSet = new Set([
    ...validTopicRoutes,
    "/blog",
    "/rss.xml",
    ...Array.from(publishedSlugs, (s) => `/blog/${s}`),
  ]);

  const bodyAnchorCounts = new Map<string, number>();

  for (const { text, href } of rawLinks) {
    const anchorWords = text
      .split(/\s+/)
      .map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""))
      .filter(Boolean);
    if (anchorWords.length < 2) {
      throw new Error(
        `[${fileLabel}] field "body": link anchor "${text}" to "${href}" must have at least 2 words.`
      );
    }

    const pairKey = `${href}|||${text}`;
    const count = (bodyAnchorCounts.get(pairKey) || 0) + 1;
    bodyAnchorCounts.set(pairKey, count);
    if (count > 2) {
      throw new Error(
        `[${fileLabel}] field "body": anchor "${text}" to "${href}" appears more than twice in the same post.`
      );
    }

    if (
      href.startsWith("https://") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:")
    ) {
      if (href.startsWith("https://www.thelumbiniexports.in")) {
        const rel = href.slice("https://www.thelumbiniexports.in".length) || "/";
        const basePath = rel.split(/[?#]/)[0] || "/";
        if (!validStaticSet.has(basePath)) {
          throw new Error(
            `[${fileLabel}] field "body": broken internal URL "${href}".`
          );
        }
      }
      continue;
    }

    if (href.startsWith("#")) {
      const targetId = href.slice(1);
      if (!targetId || !headingIds.has(targetId)) {
        throw new Error(
          `[${fileLabel}] field "body": broken heading anchor "${href}".`
        );
      }
      continue;
    }

    if (href.startsWith("/") && !href.startsWith("//")) {
      const basePath = href.split(/[?#]/)[0] || "/";
      if (basePath.startsWith("/images/") || basePath.startsWith("/brand/")) {
        const diskPath = path.join(process.cwd(), "public", basePath.slice(1));
        if (!fs.existsSync(diskPath)) {
          throw new Error(
            `[${fileLabel}] field "body": referenced static asset "${href}" does not exist in public/.`
          );
        }
        continue;
      }

      if (!validStaticSet.has(basePath)) {
        throw new Error(
          `[${fileLabel}] field "body": broken internal link "${href}" (if linking to a draft blog post, drafts are excluded from public routes).`
        );
      }
    }
  }
}

export function parseBlogSourceFile(
  rawFileContent: string,
  fileName: string
): RawBlogAuditRecord {
  const fileLabel = `content/blog/${fileName}`;
  if (!fileName.endsWith(".mdx")) {
    throw new Error(`[${fileLabel}] field "filename": post files must use .mdx extension.`);
  }
  const expectedSlug = fileName.slice(0, -4);
  if (!SLUG_RE.test(expectedSlug)) {
    throw new Error(
      `[${fileLabel}] field "filename": "${fileName}" must use lowercase hyphenated characters only.`
    );
  }

  let parsedMatter: matter.GrayMatterFile<string>;
  try {
    parsedMatter = matter(rawFileContent);
  } catch (err) {
    throw new Error(
      `[${fileLabel}] field "frontmatter": failed to parse YAML frontmatter (${err instanceof Error ? err.message : String(err)}).`
    );
  }

  const normalizedData: Record<string, unknown> = {
    ...parsedMatter.data,
    publishedAt: normalizeDateField(parsedMatter.data.publishedAt),
    updatedAt:
      parsedMatter.data.updatedAt !== undefined
        ? normalizeDateField(parsedMatter.data.updatedAt)
        : undefined,
  };

  const schema = buildFrontmatterSchema(expectedSlug, fileName);
  const result = schema.safeParse(normalizedData);
  if (!result.success) {
    const issue = result.error.issues[0];
    const fieldName = issue.path.length > 0 ? issue.path.join(".") : "frontmatter";
    throw new Error(`[${fileLabel}] field "${fieldName}": ${issue.message}`);
  }

  const data = result.data;
  const reading = estimateReadingTime(parsedMatter.content);
  const headings = extractHeadings(parsedMatter.content);

  const post: BlogPost = {
    title: data.title,
    ...(data.seoTitle ? { seoTitle: data.seoTitle } : {}),
    slug: data.slug,
    description: data.description,
    answerBlock: data.answerBlock,
    primaryQuery: data.primaryQuery,
    canonicalTopicPage: data.canonicalTopicPage,
    publishedAt: data.publishedAt,
    updatedAt: data.updatedAt,
    status: data.status,
    coverImage: data.coverImage as ImageSlotKey,
    coverAlt: data.coverAlt,
    relatedStones: Array.from(new Set(data.relatedStones)),
    readingTimeMinutes: reading.minutes,
    readingTimeText: reading.text,
    headings,
    body: parsedMatter.content,
    sourceFile: fileName,
  };

  return {
    post,
    reviewNotes: data.reviewNotes,
  };
}

/**
 * Validates and loads all MDX posts from `content/blog/*.mdx` (excluding `_template.mdx` / `_`-prefixed files).
 * Fails loudly at build time with the exact file name and field on any schema or integrity violation.
 */
export function getAllBlogRecords(dirPath: string = BLOG_CONTENT_DIR): RawBlogAuditRecord[] {
  const exists =
    dirPath === BLOG_CONTENT_DIR
      ? fs.existsSync(path.join(process.cwd(), "content", "blog"))
      : fs.existsSync(/*turbopackIgnore: true*/ dirPath);
  if (!exists) {
    return [];
  }

  const entries = (
    dirPath === BLOG_CONTENT_DIR
      ? fs.readdirSync(path.join(process.cwd(), "content", "blog"), { withFileTypes: true })
      : fs.readdirSync(/*turbopackIgnore: true*/ dirPath, { withFileTypes: true })
  )
    .filter(
      (entry) =>
        entry.isFile() &&
        entry.name.endsWith(".mdx") &&
        !entry.name.startsWith("_")
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  const records = entries.map((entry) => {
    const raw =
      dirPath === BLOG_CONTENT_DIR
        ? fs.readFileSync(
            path.join(process.cwd(), "content", "blog", entry.name),
            "utf8"
          )
        : fs.readFileSync(
            /*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ dirPath, entry.name),
            "utf8"
          );
    return parseBlogSourceFile(raw, entry.name);
  });

  // Cross-post uniqueness checks
  const seenTitles = new Map<string, string>();
  const seenDescs = new Map<string, string>();
  const seenAlts = new Map<string, string>();

  for (const { post } of records) {
    const fileLabel = `content/blog/${post.sourceFile}`;
    const titleKey = post.title.toLowerCase();
    const descKey = post.description.toLowerCase();
    const altKey = post.coverAlt.toLowerCase();

    if (seenTitles.has(titleKey)) {
      throw new Error(
        `[${fileLabel}] field "title": duplicate title also used in ${seenTitles.get(titleKey)}.`
      );
    }
    seenTitles.set(titleKey, post.sourceFile);

    if (seenDescs.has(descKey)) {
      throw new Error(
        `[${fileLabel}] field "description": duplicate description also used in ${seenDescs.get(descKey)}.`
      );
    }
    seenDescs.set(descKey, post.sourceFile);

    if (seenAlts.has(altKey)) {
      throw new Error(
        `[${fileLabel}] field "coverAlt": duplicate coverAlt also used in ${seenAlts.get(altKey)}.`
      );
    }
    seenAlts.set(altKey, post.sourceFile);
  }

  const publishedSlugs = new Set(
    records.filter((r) => r.post.status === "published").map((r) => r.post.slug)
  );
  const validTopicRoutes = getValidTopicRouteSet();

  for (const { post } of records) {
    assertBodySafetyAndLinks(post, publishedSlugs, validTopicRoutes);
  }

  return records;
}

export function getAllBlogPosts(dirPath: string = BLOG_CONTENT_DIR): BlogPost[] {
  return getAllBlogRecords(dirPath).map((r) => r.post);
}

/**
 * Returns only `status: "published"` posts ordered newest-first.
 * Drafts are always excluded from routes, index listings, sitemap, RSS, and internal links.
 */
export function getPublishedBlogPosts(dirPath: string = BLOG_CONTENT_DIR): BlogPost[] {
  return getAllBlogPosts(dirPath)
    .filter((post) => post.status === "published")
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function getPublishedBlogPostBySlug(
  slug: string,
  dirPath: string = BLOG_CONTENT_DIR
): BlogPost | undefined {
  return getPublishedBlogPosts(dirPath).find((post) => post.slug === slug);
}

export function getRelatedPublishedPostsForStone(
  stoneSlug: string,
  dirPath: string = BLOG_CONTENT_DIR
): BlogPost[] {
  return getPublishedBlogPosts(dirPath).filter((post) =>
    post.relatedStones.includes(stoneSlug)
  );
}

export function getBlogTotalPages(totalPublished: number): number {
  return Math.max(1, Math.ceil(totalPublished / BLOG_PAGE_SIZE));
}
