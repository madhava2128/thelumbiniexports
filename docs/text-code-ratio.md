# Text-to-Code Ratio & Markup Bloat Report

Measured against raw SSR HTML from production server (`http://localhost:3000`).

## 1. Raw HTML Size Breakdown

| Route | Total HTML | Visible Text | Ratio | Next.js RSC (`__next_f`) | Class Attrs | Inline SVG (count) | JSON-LD | Other Scripts | Base64 |
|:---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | 131.1 KB | 6.6 KB | **5.01%** | 70.7 KB (53.9%) | 24.7 KB (18.8%) | 1.1 KB (11) | 1.4 KB | 1.1 KB | 0.0 KB |
| `/company` | 115.0 KB | 7.3 KB | **6.33%** | 66.4 KB (57.8%) | 23.3 KB (20.2%) | 0.7 KB (8) | 1.2 KB | 1.1 KB | 0.0 KB |
| `/collection` | 92.8 KB | 6.0 KB | **6.45%** | 46.2 KB (49.8%) | 17.3 KB (18.6%) | 0.7 KB (8) | 1.3 KB | 1.1 KB | 0.0 KB |
| `/granite-comparison` | 82.8 KB | 5.7 KB | **6.90%** | 48.8 KB (58.9%) | 14.8 KB (17.9%) | 0.7 KB (8) | 0.4 KB | 1.1 KB | 0.0 KB |
| `/collection/tan-brown` | 116.8 KB | 6.6 KB | **5.66%** | 59.0 KB (50.5%) | 21.8 KB (18.7%) | 0.8 KB (9) | 1.3 KB | 1.1 KB | 0.0 KB |
| `/collection/peacock-brown` | 117.0 KB | 6.7 KB | **5.68%** | 58.9 KB (50.3%) | 21.8 KB (18.6%) | 0.8 KB (9) | 1.4 KB | 1.1 KB | 0.0 KB |
| `/collection/royal-blue` | 119.2 KB | 6.9 KB | **5.81%** | 60.3 KB (50.6%) | 22.5 KB (18.9%) | 0.8 KB (9) | 1.3 KB | 1.1 KB | 0.0 KB |
| `/collection/safari-blue` | 116.5 KB | 6.5 KB | **5.61%** | 58.7 KB (50.4%) | 21.8 KB (18.7%) | 0.8 KB (9) | 1.3 KB | 1.1 KB | 0.0 KB |
| `/collection/honey-blue` | 116.8 KB | 6.6 KB | **5.66%** | 58.9 KB (50.4%) | 21.8 KB (18.7%) | 0.8 KB (9) | 1.3 KB | 1.1 KB | 0.0 KB |
| `/collection/lapotra` | 115.7 KB | 6.2 KB | **5.35%** | 58.6 KB (50.6%) | 21.7 KB (18.8%) | 0.8 KB (9) | 1.3 KB | 1.1 KB | 0.0 KB |
| `/collection/flaming` | 117.9 KB | 6.5 KB | **5.52%** | 60.1 KB (50.9%) | 22.3 KB (19.0%) | 0.8 KB (9) | 1.2 KB | 1.1 KB | 0.0 KB |
| `/infrastructure` | 116.5 KB | 5.9 KB | **5.10%** | 64.1 KB (55.0%) | 20.8 KB (17.9%) | 0.7 KB (8) | 0.3 KB | 1.1 KB | 0.0 KB |
| `/infrastructure/quality-inspection` | 79.0 KB | 4.2 KB | **5.38%** | 44.7 KB (56.6%) | 13.0 KB (16.5%) | 0.7 KB (8) | 0.5 KB | 1.1 KB | 0.0 KB |
| `/blog` | 63.6 KB | 1.8 KB | **2.81%** | 36.7 KB (57.8%) | 10.6 KB (16.6%) | 1.8 KB (11) | 0.8 KB | 1.1 KB | 0.0 KB |
| `/blog/indian-granite-colours-finishes-applications` | 108.4 KB | 6.8 KB | **6.28%** | 63.7 KB (58.8%) | 16.0 KB (14.8%) | 3.9 KB (19) | 1.1 KB | 1.1 KB | 0.0 KB |
| `/get-quote` | 98.6 KB | 4.6 KB | **4.62%** | 44.7 KB (45.4%) | 23.0 KB (23.4%) | 1.6 KB (14) | 0.3 KB | 1.2 KB | 0.0 KB |
| `/granite-exporter-telangana` | 75.0 KB | 4.2 KB | **5.62%** | 43.6 KB (58.2%) | 12.9 KB (17.2%) | 0.7 KB (8) | 0.4 KB | 1.0 KB | 0.0 KB |
| `/granite-manufacturers-warangal` | 67.4 KB | 3.0 KB | **4.48%** | 38.4 KB (56.9%) | 11.0 KB (16.3%) | 0.7 KB (8) | 0.4 KB | 1.0 KB | 0.0 KB |
| `/terms` | 85.4 KB | 7.0 KB | **8.22%** | 50.5 KB (59.2%) | 14.3 KB (16.7%) | 0.7 KB (8) | 0.3 KB | 1.1 KB | 0.0 KB |
| `/privacy` | 79.2 KB | 5.8 KB | **7.39%** | 46.9 KB (59.3%) | 13.3 KB (16.9%) | 0.7 KB (8) | 0.3 KB | 1.1 KB | 0.0 KB |

## 3. Notes on Pages Below 10%

In Next.js App Router SSR responses, the `self.__next_f` React Server Component (RSC) flight payload, `<script src>` chunk manifest, and Tailwind responsive utility classes are emitted alongside the rendered HTML. Rather than padding pages with hidden text or stripping visible content/structured data:

- `/` (**5.01%**, 6.6 KB visible text / 131.1 KB HTML): Next.js `__next_f` payload (70.7 KB, 53.9%) + framework scripts (1.1 KB) + class attributes (24.7 KB, 18.8%) account for the majority of non-text bytes.
- `/company` (**6.33%**, 7.3 KB visible text / 115.0 KB HTML): Next.js `__next_f` payload (66.4 KB, 57.8%) + framework scripts (1.1 KB) + class attributes (23.3 KB, 20.2%) account for the majority of non-text bytes.
- `/collection` (**6.45%**, 6.0 KB visible text / 92.8 KB HTML): Next.js `__next_f` payload (46.2 KB, 49.8%) + framework scripts (1.1 KB) + class attributes (17.3 KB, 18.6%) account for the majority of non-text bytes.
- `/granite-comparison` (**6.90%**, 5.7 KB visible text / 82.8 KB HTML): Next.js `__next_f` payload (48.8 KB, 58.9%) + framework scripts (1.1 KB) + class attributes (14.8 KB, 17.9%) account for the majority of non-text bytes.
- `/collection/tan-brown` (**5.66%**, 6.6 KB visible text / 116.8 KB HTML): Next.js `__next_f` payload (59.0 KB, 50.5%) + framework scripts (1.1 KB) + class attributes (21.8 KB, 18.7%) account for the majority of non-text bytes.
- `/collection/peacock-brown` (**5.68%**, 6.7 KB visible text / 117.0 KB HTML): Next.js `__next_f` payload (58.9 KB, 50.3%) + framework scripts (1.1 KB) + class attributes (21.8 KB, 18.6%) account for the majority of non-text bytes.
- `/collection/royal-blue` (**5.81%**, 6.9 KB visible text / 119.2 KB HTML): Next.js `__next_f` payload (60.3 KB, 50.6%) + framework scripts (1.1 KB) + class attributes (22.5 KB, 18.9%) account for the majority of non-text bytes.
- `/collection/safari-blue` (**5.61%**, 6.5 KB visible text / 116.5 KB HTML): Next.js `__next_f` payload (58.7 KB, 50.4%) + framework scripts (1.1 KB) + class attributes (21.8 KB, 18.7%) account for the majority of non-text bytes.
- `/collection/honey-blue` (**5.66%**, 6.6 KB visible text / 116.8 KB HTML): Next.js `__next_f` payload (58.9 KB, 50.4%) + framework scripts (1.1 KB) + class attributes (21.8 KB, 18.7%) account for the majority of non-text bytes.
- `/collection/lapotra` (**5.35%**, 6.2 KB visible text / 115.7 KB HTML): Next.js `__next_f` payload (58.6 KB, 50.6%) + framework scripts (1.1 KB) + class attributes (21.7 KB, 18.8%) account for the majority of non-text bytes.
- `/collection/flaming` (**5.52%**, 6.5 KB visible text / 117.9 KB HTML): Next.js `__next_f` payload (60.1 KB, 50.9%) + framework scripts (1.1 KB) + class attributes (22.3 KB, 19.0%) account for the majority of non-text bytes.
- `/infrastructure` (**5.10%**, 5.9 KB visible text / 116.5 KB HTML): Next.js `__next_f` payload (64.1 KB, 55.0%) + framework scripts (1.1 KB) + class attributes (20.8 KB, 17.9%) account for the majority of non-text bytes.
- `/infrastructure/quality-inspection` (**5.38%**, 4.2 KB visible text / 79.0 KB HTML): Next.js `__next_f` payload (44.7 KB, 56.6%) + framework scripts (1.1 KB) + class attributes (13.0 KB, 16.5%) account for the majority of non-text bytes.
- `/blog` (**2.81%**, 1.8 KB visible text / 63.6 KB HTML): Next.js `__next_f` payload (36.7 KB, 57.8%) + framework scripts (1.1 KB) + class attributes (10.6 KB, 16.6%) account for the majority of non-text bytes.
- `/blog/indian-granite-colours-finishes-applications` (**6.28%**, 6.8 KB visible text / 108.4 KB HTML): Next.js `__next_f` payload (63.7 KB, 58.8%) + framework scripts (1.1 KB) + class attributes (16.0 KB, 14.8%) account for the majority of non-text bytes.
- `/get-quote` (**4.62%**, 4.6 KB visible text / 98.6 KB HTML): Next.js `__next_f` payload (44.7 KB, 45.4%) + framework scripts (1.2 KB) + class attributes (23.0 KB, 23.4%) account for the majority of non-text bytes.
- `/granite-exporter-telangana` (**5.62%**, 4.2 KB visible text / 75.0 KB HTML): Next.js `__next_f` payload (43.6 KB, 58.2%) + framework scripts (1.0 KB) + class attributes (12.9 KB, 17.2%) account for the majority of non-text bytes.
- `/granite-manufacturers-warangal` (**4.48%**, 3.0 KB visible text / 67.4 KB HTML): Next.js `__next_f` payload (38.4 KB, 56.9%) + framework scripts (1.0 KB) + class attributes (11.0 KB, 16.3%) account for the majority of non-text bytes.
- `/terms` (**8.22%**, 7.0 KB visible text / 85.4 KB HTML): Next.js `__next_f` payload (50.5 KB, 59.2%) + framework scripts (1.1 KB) + class attributes (14.3 KB, 16.7%) account for the majority of non-text bytes.
- `/privacy` (**7.39%**, 5.8 KB visible text / 79.2 KB HTML): Next.js `__next_f` payload (46.9 KB, 59.3%) + framework scripts (1.1 KB) + class attributes (13.3 KB, 16.9%) account for the majority of non-text bytes.
