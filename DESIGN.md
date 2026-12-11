# Design System — The Lumbini Exports

## Brand Tokens

- **Palette (`src/app/globals.css`)**:
  - `--obsidian`: `#252827` (primary brand text on light surfaces; primary dark background for header, footer, and page headers)
  - `--gold`: `#B89555` (borders, structural rules, separators, and icons)
  - `--ivory`: `#F3F0E8` (primary light page background)
  - `--ivory-surface`: `#FAF8F5` (elevated card and panel background)
  - `--sage`: `#53645A` (secondary architectural accent)
  - `--stone`: `#777C7D` (neutral dividers and structural borders)
  - `--stone-grey-text`: `#4F5455` (darkened derived shade of Stone Grey for small body/meta text; provides ~6.76:1 contrast on `#F3F0E8` and ~7.23:1 on `#FAF8F5`, exceeding the 4.5:1 WCAG AA minimum)
- **Typography**:
  - Display and section headings: **Cormorant Garamond** (`--font-cormorant` / `font-serif`)
  - Body, navigation, and metadata: **DM Sans** (`--font-dm-sans` / `font-sans`)
- **Shape & Elevation**:
  - Single border radius: `--radius-blog` (`rounded-xs`, `0.125rem`)
  - Elevation: `shadow-xs` only; no additional shadows, gradients, or glassmorphism

---

## Blog

All Granite Blog UI (`/blog` and `/blog/[slug]`) reuses the existing brand palette, typography, spacing scale, radius, and `shadow-xs` elevation without adding new colours, fonts, shadows, or radius values.

- **Article typography & measure (`18px` body, `~1.7` line-height, `68ch` max-width, left-aligned, Cormorant Garamond headings)**: Keeps long-form technical granite reading comfortable and scannable while preserving brand authority in display and section headings.
- **Text colour roles (`obsidian` body on `ivory`; `--blog-meta-text` / `--stone-grey-text` `#4F5455` for meta text; `--blog-answer-bg` derived ivory-darker tint for AnswerBlock; `gold` restricted to borders, rules, and icons)**: Maintains crisp body contrast on ivory surfaces, keeps AnswerBlock quiet and distinguishable with a gold left rule, guarantees >= 4.5:1 WCAG AA contrast on small dates/author metadata (~6.76:1 vs `#F3F0E8`, ~7.23:1 vs `#FAF8F5`), and prevents low-contrast gold text on light backgrounds.
- **Shared spacing, single `rounded-xs` radius, and existing `shadow-xs` elevation**: Ensures `/blog` and article pages feel native to Company, Collection, and Infrastructure pages with zero visual drift or new visual effects.
- **Single-definition editorial components (`PostCard`, `PostMeta`, `AnswerBlock`, `Callout`, `PostTable`, `RelatedLinks`, shared `Breadcrumbs`)**: Prevents duplicate markup across index and post templates, guarantees semantic table captions/headers and breadcrumb trails, and keeps client JS at zero.
- **Anti-template editorial layout (featured left-image post + clean vertical list on `/blog`; single readable column + slim sticky contents list on wide article viewports)**: Avoids generic three-column gradient-and-emoji card grids so technical granite articles remain structured, architectural, and scannable across mobile and desktop.
- **Optional `seoTitle` frontmatter override (`src/lib/blog.ts`, `src/lib/metadata.ts`)**: Articles may specify an optional `seoTitle` (`<= 60` characters including `" | The Lumbini Exports"`). When present, `<title>`, `og:title`, and `twitter:title` use `seoTitle` while the visible page `<h1>` and `BlogPosting.headline` remain the post `title`.
