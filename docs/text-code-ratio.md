# Text-to-Code Ratio & Markup Bloat Report

Measured against raw SSR HTML from production server (`http://localhost:3000`).

## 1. Raw HTML Size Breakdown

| Route | Total HTML | Visible Text | Ratio | Next.js RSC (`__next_f`) | Class Attrs | Inline SVG (count) | JSON-LD | Other Scripts | Base64 |
|:---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | 131.1 KB | 6.6 KB | **5.01%** | 70.7 KB (53.9%) | 24.7 KB (18.8%) | 1.1 KB (11) | 1.4 KB | 1.1 KB | 0.0 KB |
| `/company` | 115.0 KB | 7.3 KB | **6.33%** | 66.4 KB (57.8%) | 23.3 KB (20.2%) | 0.7 KB (8) | 1.2 KB | 1.1 KB | 0.0 KB |
| `/collection` | 92.8 KB | 6.0 KB | **6.45%** | 46.2 KB (49.8%) | 17.3 KB (18.6%) | 0.7 KB (8) | 1.3 KB | 1.1 KB | 0.0 KB |
| `/granite-comparison` | 83.5 KB | 5.9 KB | **7.02%** | 49.2 KB (58.9%) | 14.9 KB (17.8%) | 0.7 KB (8) | 0.4 KB | 1.1 KB | 0.0 KB |
| `/collection/tan-brown` | 120.9 KB | 7.2 KB | **5.96%** | 61.3 KB (50.7%) | 22.7 KB (18.7%) | 0.8 KB (9) | 1.3 KB | 1.1 KB | 0.0 KB |
| `/collection/peacock-brown` | 118.3 KB | 6.8 KB | **5.77%** | 59.6 KB (50.4%) | 22.1 KB (18.7%) | 0.8 KB (9) | 1.4 KB | 1.1 KB | 0.0 KB |
| `/collection/royal-blue` | 120.5 KB | 7.1 KB | **5.90%** | 61.0 KB (50.7%) | 22.8 KB (18.9%) | 0.8 KB (9) | 1.3 KB | 1.1 KB | 0.0 KB |
| `/collection/safari-blue` | 116.5 KB | 6.5 KB | **5.61%** | 58.7 KB (50.4%) | 21.8 KB (18.7%) | 0.8 KB (9) | 1.3 KB | 1.1 KB | 0.0 KB |
| `/collection/honey-blue` | 116.8 KB | 6.6 KB | **5.66%** | 58.9 KB (50.4%) | 21.8 KB (18.7%) | 0.8 KB (9) | 1.3 KB | 1.1 KB | 0.0 KB |
| `/collection/lapotra` | 120.7 KB | 6.9 KB | **5.72%** | 61.5 KB (50.9%) | 22.8 KB (18.9%) | 0.8 KB (9) | 1.3 KB | 1.1 KB | 0.0 KB |
| `/collection/flaming` | 121.7 KB | 7.0 KB | **5.79%** | 62.2 KB (51.2%) | 23.2 KB (19.0%) | 0.8 KB (9) | 1.2 KB | 1.1 KB | 0.0 KB |
| `/infrastructure` | 116.5 KB | 5.9 KB | **5.10%** | 64.1 KB (55.0%) | 20.8 KB (17.9%) | 0.7 KB (8) | 0.3 KB | 1.1 KB | 0.0 KB |
| `/infrastructure/quality-inspection` | 79.0 KB | 4.2 KB | **5.38%** | 44.7 KB (56.6%) | 13.0 KB (16.5%) | 0.7 KB (8) | 0.5 KB | 1.1 KB | 0.0 KB |
| `/blog` | 96.1 KB | 2.8 KB | **2.92%** | 54.9 KB (57.1%) | 15.1 KB (15.7%) | 6.1 KB (23) | 1.4 KB | 1.1 KB | 0.0 KB |
| `/blog/granite-slabs-or-tiles-difference` | 93.9 KB | 7.1 KB | **7.54%** | 55.3 KB (58.9%) | 13.1 KB (13.9%) | 2.8 KB (15) | 1.1 KB | 1.1 KB | 0.0 KB |
| `/blog/indian-granite-colours-finishes-applications` | 108.4 KB | 6.8 KB | **6.28%** | 63.7 KB (58.8%) | 16.0 KB (14.8%) | 3.9 KB (19) | 1.1 KB | 1.1 KB | 0.0 KB |
| `/blog/flamed-finish-vs-polished-finish-granite` | 97.7 KB | 7.5 KB | **7.69%** | 57.1 KB (58.4%) | 13.4 KB (13.7%) | 3.1 KB (16) | 1.1 KB | 1.1 KB | 0.0 KB |
| `/blog/how-to-request-a-granite-quote` | 95.7 KB | 7.2 KB | **7.56%** | 55.7 KB (58.2%) | 13.0 KB (13.6%) | 3.1 KB (16) | 1.1 KB | 1.1 KB | 0.0 KB |
| `/blog/lapotra-granite-finish-explained` | 94.1 KB | 7.0 KB | **7.48%** | 54.9 KB (58.3%) | 12.8 KB (13.6%) | 2.9 KB (15) | 1.0 KB | 1.1 KB | 0.0 KB |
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
- `/granite-comparison` (**7.02%**, 5.9 KB visible text / 83.5 KB HTML): Next.js `__next_f` payload (49.2 KB, 58.9%) + framework scripts (1.1 KB) + class attributes (14.9 KB, 17.8%) account for the majority of non-text bytes.
- `/collection/tan-brown` (**5.96%**, 7.2 KB visible text / 120.9 KB HTML): Next.js `__next_f` payload (61.3 KB, 50.7%) + framework scripts (1.1 KB) + class attributes (22.7 KB, 18.7%) account for the majority of non-text bytes.
- `/collection/peacock-brown` (**5.77%**, 6.8 KB visible text / 118.3 KB HTML): Next.js `__next_f` payload (59.6 KB, 50.4%) + framework scripts (1.1 KB) + class attributes (22.1 KB, 18.7%) account for the majority of non-text bytes.
- `/collection/royal-blue` (**5.90%**, 7.1 KB visible text / 120.5 KB HTML): Next.js `__next_f` payload (61.0 KB, 50.7%) + framework scripts (1.1 KB) + class attributes (22.8 KB, 18.9%) account for the majority of non-text bytes.
- `/collection/safari-blue` (**5.61%**, 6.5 KB visible text / 116.5 KB HTML): Next.js `__next_f` payload (58.7 KB, 50.4%) + framework scripts (1.1 KB) + class attributes (21.8 KB, 18.7%) account for the majority of non-text bytes.
- `/collection/honey-blue` (**5.66%**, 6.6 KB visible text / 116.8 KB HTML): Next.js `__next_f` payload (58.9 KB, 50.4%) + framework scripts (1.1 KB) + class attributes (21.8 KB, 18.7%) account for the majority of non-text bytes.
- `/collection/lapotra` (**5.72%**, 6.9 KB visible text / 120.7 KB HTML): Next.js `__next_f` payload (61.5 KB, 50.9%) + framework scripts (1.1 KB) + class attributes (22.8 KB, 18.9%) account for the majority of non-text bytes.
- `/collection/flaming` (**5.79%**, 7.0 KB visible text / 121.7 KB HTML): Next.js `__next_f` payload (62.2 KB, 51.2%) + framework scripts (1.1 KB) + class attributes (23.2 KB, 19.0%) account for the majority of non-text bytes.
- `/infrastructure` (**5.10%**, 5.9 KB visible text / 116.5 KB HTML): Next.js `__next_f` payload (64.1 KB, 55.0%) + framework scripts (1.1 KB) + class attributes (20.8 KB, 17.9%) account for the majority of non-text bytes.
- `/infrastructure/quality-inspection` (**5.38%**, 4.2 KB visible text / 79.0 KB HTML): Next.js `__next_f` payload (44.7 KB, 56.6%) + framework scripts (1.1 KB) + class attributes (13.0 KB, 16.5%) account for the majority of non-text bytes.
- `/blog` (**2.92%**, 2.8 KB visible text / 96.1 KB HTML): Next.js `__next_f` payload (54.9 KB, 57.1%) + framework scripts (1.1 KB) + class attributes (15.1 KB, 15.7%) account for the majority of non-text bytes.
- `/blog/granite-slabs-or-tiles-difference` (**7.54%**, 7.1 KB visible text / 93.9 KB HTML): Next.js `__next_f` payload (55.3 KB, 58.9%) + framework scripts (1.1 KB) + class attributes (13.1 KB, 13.9%) account for the majority of non-text bytes.
- `/blog/indian-granite-colours-finishes-applications` (**6.28%**, 6.8 KB visible text / 108.4 KB HTML): Next.js `__next_f` payload (63.7 KB, 58.8%) + framework scripts (1.1 KB) + class attributes (16.0 KB, 14.8%) account for the majority of non-text bytes.
- `/blog/flamed-finish-vs-polished-finish-granite` (**7.69%**, 7.5 KB visible text / 97.7 KB HTML): Next.js `__next_f` payload (57.1 KB, 58.4%) + framework scripts (1.1 KB) + class attributes (13.4 KB, 13.7%) account for the majority of non-text bytes.
- `/blog/how-to-request-a-granite-quote` (**7.56%**, 7.2 KB visible text / 95.7 KB HTML): Next.js `__next_f` payload (55.7 KB, 58.2%) + framework scripts (1.1 KB) + class attributes (13.0 KB, 13.6%) account for the majority of non-text bytes.
- `/blog/lapotra-granite-finish-explained` (**7.48%**, 7.0 KB visible text / 94.1 KB HTML): Next.js `__next_f` payload (54.9 KB, 58.3%) + framework scripts (1.1 KB) + class attributes (12.8 KB, 13.6%) account for the majority of non-text bytes.
- `/get-quote` (**4.62%**, 4.6 KB visible text / 98.6 KB HTML): Next.js `__next_f` payload (44.7 KB, 45.4%) + framework scripts (1.2 KB) + class attributes (23.0 KB, 23.4%) account for the majority of non-text bytes.
- `/granite-exporter-telangana` (**5.62%**, 4.2 KB visible text / 75.0 KB HTML): Next.js `__next_f` payload (43.6 KB, 58.2%) + framework scripts (1.0 KB) + class attributes (12.9 KB, 17.2%) account for the majority of non-text bytes.
- `/granite-manufacturers-warangal` (**4.48%**, 3.0 KB visible text / 67.4 KB HTML): Next.js `__next_f` payload (38.4 KB, 56.9%) + framework scripts (1.0 KB) + class attributes (11.0 KB, 16.3%) account for the majority of non-text bytes.
- `/terms` (**8.22%**, 7.0 KB visible text / 85.4 KB HTML): Next.js `__next_f` payload (50.5 KB, 59.2%) + framework scripts (1.1 KB) + class attributes (14.3 KB, 16.7%) account for the majority of non-text bytes.
- `/privacy` (**7.39%**, 5.8 KB visible text / 79.2 KB HTML): Next.js `__next_f` payload (46.9 KB, 59.3%) + framework scripts (1.1 KB) + class attributes (13.3 KB, 16.9%) account for the majority of non-text bytes.
