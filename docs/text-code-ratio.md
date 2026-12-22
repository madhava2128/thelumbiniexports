# Text-to-Code Ratio & Markup Bloat Report

Measured against raw SSR HTML from production server (`http://localhost:3000`).

## 1. Raw HTML Size Breakdown

| Route | Total HTML | Visible Text | Ratio | Next.js RSC (`__next_f`) | Class Attrs | Inline SVG (count) | JSON-LD | Other Scripts | Base64 |
|:---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | 131.7 KB | 6.5 KB | **4.94%** | 71.2 KB (54.0%) | 24.7 KB (18.8%) | 1.1 KB (11) | 1.4 KB | 1.1 KB | 0.0 KB |
| `/company` | 115.5 KB | 6.5 KB | **5.64%** | 66.8 KB (57.9%) | 23.4 KB (20.2%) | 0.7 KB (8) | 1.8 KB | 1.1 KB | 0.0 KB |
| `/collection` | 95.8 KB | 5.9 KB | **6.16%** | 47.9 KB (50.0%) | 17.3 KB (18.1%) | 0.7 KB (8) | 2.5 KB | 1.1 KB | 0.0 KB |
| `/granite-comparison` | 86.8 KB | 5.9 KB | **6.83%** | 51.0 KB (58.8%) | 15.0 KB (17.3%) | 0.7 KB (8) | 1.7 KB | 1.1 KB | 0.0 KB |
| `/collection/tan-brown` | 123.8 KB | 6.1 KB | **4.93%** | 63.4 KB (51.2%) | 23.7 KB (19.2%) | 0.8 KB (9) | 1.7 KB | 1.1 KB | 0.0 KB |
| `/collection/peacock-brown` | 121.6 KB | 6.0 KB | **4.96%** | 61.9 KB (50.9%) | 23.1 KB (19.0%) | 0.8 KB (9) | 1.7 KB | 1.1 KB | 0.0 KB |
| `/collection/royal-blue` | 125.3 KB | 6.6 KB | **5.28%** | 64.2 KB (51.2%) | 24.0 KB (19.2%) | 0.8 KB (9) | 1.7 KB | 1.1 KB | 0.0 KB |
| `/collection/safari-blue` | 120.0 KB | 5.8 KB | **4.87%** | 61.0 KB (50.9%) | 22.8 KB (19.0%) | 0.8 KB (9) | 1.7 KB | 1.1 KB | 0.0 KB |
| `/collection/honey-blue` | 120.3 KB | 5.9 KB | **4.90%** | 61.2 KB (50.9%) | 22.9 KB (19.0%) | 0.8 KB (9) | 1.7 KB | 1.1 KB | 0.0 KB |
| `/collection/lapotra` | 123.5 KB | 5.7 KB | **4.62%** | 63.5 KB (51.4%) | 23.9 KB (19.4%) | 0.8 KB (9) | 1.7 KB | 1.1 KB | 0.0 KB |
| `/collection/flaming` | 124.9 KB | 6.0 KB | **4.83%** | 64.5 KB (51.6%) | 24.2 KB (19.4%) | 0.8 KB (9) | 1.7 KB | 1.1 KB | 0.0 KB |
| `/infrastructure` | 119.7 KB | 6.0 KB | **5.01%** | 65.9 KB (55.1%) | 20.9 KB (17.5%) | 0.7 KB (8) | 1.6 KB | 1.1 KB | 0.0 KB |
| `/infrastructure/quality-inspection` | 82.2 KB | 4.3 KB | **5.24%** | 46.5 KB (56.6%) | 13.1 KB (15.9%) | 0.7 KB (8) | 1.7 KB | 1.1 KB | 0.0 KB |
| `/blog` | 78.6 KB | 2.5 KB | **3.19%** | 43.0 KB (54.7%) | 13.0 KB (16.5%) | 0.7 KB (8) | 2.6 KB | 1.1 KB | 0.0 KB |
| `/blog/granite-slabs-or-tiles-difference` | 96.9 KB | 7.1 KB | **7.33%** | 57.0 KB (58.8%) | 13.2 KB (13.6%) | 2.8 KB (15) | 2.3 KB | 1.1 KB | 0.0 KB |
| `/blog/indian-granite-colours-finishes-applications` | 111.5 KB | 6.8 KB | **6.12%** | 65.4 KB (58.7%) | 16.1 KB (14.5%) | 3.9 KB (19) | 2.3 KB | 1.1 KB | 0.0 KB |
| `/blog/flamed-finish-vs-polished-finish-granite` | 100.7 KB | 7.5 KB | **7.47%** | 58.8 KB (58.3%) | 13.5 KB (13.4%) | 3.1 KB (16) | 2.3 KB | 1.1 KB | 0.0 KB |
| `/blog/how-to-request-a-granite-quote` | 98.8 KB | 7.2 KB | **7.33%** | 57.4 KB (58.2%) | 13.1 KB (13.3%) | 3.1 KB (16) | 2.3 KB | 1.1 KB | 0.0 KB |
| `/blog/lapotra-granite-finish-explained` | 97.1 KB | 7.0 KB | **7.25%** | 56.6 KB (58.2%) | 12.9 KB (13.3%) | 2.9 KB (15) | 2.3 KB | 1.1 KB | 0.0 KB |
| `/get-quote` | 102.4 KB | 4.6 KB | **4.53%** | 46.9 KB (45.8%) | 23.3 KB (22.7%) | 1.6 KB (14) | 1.5 KB | 1.2 KB | 0.0 KB |
| `/granite-exporter-telangana` | 78.1 KB | 4.2 KB | **5.39%** | 45.4 KB (58.1%) | 13.0 KB (16.7%) | 0.7 KB (8) | 1.6 KB | 1.0 KB | 0.0 KB |
| `/granite-manufacturers-warangal` | 70.5 KB | 3.1 KB | **4.35%** | 40.1 KB (56.9%) | 11.0 KB (15.6%) | 0.7 KB (8) | 1.6 KB | 1.0 KB | 0.0 KB |
| `/terms` | 88.6 KB | 7.1 KB | **7.98%** | 52.3 KB (59.1%) | 14.4 KB (16.2%) | 0.7 KB (8) | 1.5 KB | 1.1 KB | 0.0 KB |
| `/privacy` | 82.3 KB | 5.9 KB | **7.16%** | 48.7 KB (59.1%) | 13.4 KB (16.3%) | 0.7 KB (8) | 1.5 KB | 1.1 KB | 0.0 KB |

## 3. Notes on Pages Below 10%

In Next.js App Router SSR responses, the `self.__next_f` React Server Component (RSC) flight payload, `<script src>` chunk manifest, and Tailwind responsive utility classes are emitted alongside the rendered HTML. Rather than padding pages with hidden text or stripping visible content/structured data:

- `/` (**4.94%**, 6.5 KB visible text / 131.7 KB HTML): Next.js `__next_f` payload (71.2 KB, 54.0%) + framework scripts (1.1 KB) + class attributes (24.7 KB, 18.8%) account for the majority of non-text bytes.
- `/company` (**5.64%**, 6.5 KB visible text / 115.5 KB HTML): Next.js `__next_f` payload (66.8 KB, 57.9%) + framework scripts (1.1 KB) + class attributes (23.4 KB, 20.2%) account for the majority of non-text bytes.
- `/collection` (**6.16%**, 5.9 KB visible text / 95.8 KB HTML): Next.js `__next_f` payload (47.9 KB, 50.0%) + framework scripts (1.1 KB) + class attributes (17.3 KB, 18.1%) account for the majority of non-text bytes.
- `/granite-comparison` (**6.83%**, 5.9 KB visible text / 86.8 KB HTML): Next.js `__next_f` payload (51.0 KB, 58.8%) + framework scripts (1.1 KB) + class attributes (15.0 KB, 17.3%) account for the majority of non-text bytes.
- `/collection/tan-brown` (**4.93%**, 6.1 KB visible text / 123.8 KB HTML): Next.js `__next_f` payload (63.4 KB, 51.2%) + framework scripts (1.1 KB) + class attributes (23.7 KB, 19.2%) account for the majority of non-text bytes.
- `/collection/peacock-brown` (**4.96%**, 6.0 KB visible text / 121.6 KB HTML): Next.js `__next_f` payload (61.9 KB, 50.9%) + framework scripts (1.1 KB) + class attributes (23.1 KB, 19.0%) account for the majority of non-text bytes.
- `/collection/royal-blue` (**5.28%**, 6.6 KB visible text / 125.3 KB HTML): Next.js `__next_f` payload (64.2 KB, 51.2%) + framework scripts (1.1 KB) + class attributes (24.0 KB, 19.2%) account for the majority of non-text bytes.
- `/collection/safari-blue` (**4.87%**, 5.8 KB visible text / 120.0 KB HTML): Next.js `__next_f` payload (61.0 KB, 50.9%) + framework scripts (1.1 KB) + class attributes (22.8 KB, 19.0%) account for the majority of non-text bytes.
- `/collection/honey-blue` (**4.90%**, 5.9 KB visible text / 120.3 KB HTML): Next.js `__next_f` payload (61.2 KB, 50.9%) + framework scripts (1.1 KB) + class attributes (22.9 KB, 19.0%) account for the majority of non-text bytes.
- `/collection/lapotra` (**4.62%**, 5.7 KB visible text / 123.5 KB HTML): Next.js `__next_f` payload (63.5 KB, 51.4%) + framework scripts (1.1 KB) + class attributes (23.9 KB, 19.4%) account for the majority of non-text bytes.
- `/collection/flaming` (**4.83%**, 6.0 KB visible text / 124.9 KB HTML): Next.js `__next_f` payload (64.5 KB, 51.6%) + framework scripts (1.1 KB) + class attributes (24.2 KB, 19.4%) account for the majority of non-text bytes.
- `/infrastructure` (**5.01%**, 6.0 KB visible text / 119.7 KB HTML): Next.js `__next_f` payload (65.9 KB, 55.1%) + framework scripts (1.1 KB) + class attributes (20.9 KB, 17.5%) account for the majority of non-text bytes.
- `/infrastructure/quality-inspection` (**5.24%**, 4.3 KB visible text / 82.2 KB HTML): Next.js `__next_f` payload (46.5 KB, 56.6%) + framework scripts (1.1 KB) + class attributes (13.1 KB, 15.9%) account for the majority of non-text bytes.
- `/blog` (**3.19%**, 2.5 KB visible text / 78.6 KB HTML): Next.js `__next_f` payload (43.0 KB, 54.7%) + framework scripts (1.1 KB) + class attributes (13.0 KB, 16.5%) account for the majority of non-text bytes.
- `/blog/granite-slabs-or-tiles-difference` (**7.33%**, 7.1 KB visible text / 96.9 KB HTML): Next.js `__next_f` payload (57.0 KB, 58.8%) + framework scripts (1.1 KB) + class attributes (13.2 KB, 13.6%) account for the majority of non-text bytes.
- `/blog/indian-granite-colours-finishes-applications` (**6.12%**, 6.8 KB visible text / 111.5 KB HTML): Next.js `__next_f` payload (65.4 KB, 58.7%) + framework scripts (1.1 KB) + class attributes (16.1 KB, 14.5%) account for the majority of non-text bytes.
- `/blog/flamed-finish-vs-polished-finish-granite` (**7.47%**, 7.5 KB visible text / 100.7 KB HTML): Next.js `__next_f` payload (58.8 KB, 58.3%) + framework scripts (1.1 KB) + class attributes (13.5 KB, 13.4%) account for the majority of non-text bytes.
- `/blog/how-to-request-a-granite-quote` (**7.33%**, 7.2 KB visible text / 98.8 KB HTML): Next.js `__next_f` payload (57.4 KB, 58.2%) + framework scripts (1.1 KB) + class attributes (13.1 KB, 13.3%) account for the majority of non-text bytes.
- `/blog/lapotra-granite-finish-explained` (**7.25%**, 7.0 KB visible text / 97.1 KB HTML): Next.js `__next_f` payload (56.6 KB, 58.2%) + framework scripts (1.1 KB) + class attributes (12.9 KB, 13.3%) account for the majority of non-text bytes.
- `/get-quote` (**4.53%**, 4.6 KB visible text / 102.4 KB HTML): Next.js `__next_f` payload (46.9 KB, 45.8%) + framework scripts (1.2 KB) + class attributes (23.3 KB, 22.7%) account for the majority of non-text bytes.
- `/granite-exporter-telangana` (**5.39%**, 4.2 KB visible text / 78.1 KB HTML): Next.js `__next_f` payload (45.4 KB, 58.1%) + framework scripts (1.0 KB) + class attributes (13.0 KB, 16.7%) account for the majority of non-text bytes.
- `/granite-manufacturers-warangal` (**4.35%**, 3.1 KB visible text / 70.5 KB HTML): Next.js `__next_f` payload (40.1 KB, 56.9%) + framework scripts (1.0 KB) + class attributes (11.0 KB, 15.6%) account for the majority of non-text bytes.
- `/terms` (**7.98%**, 7.1 KB visible text / 88.6 KB HTML): Next.js `__next_f` payload (52.3 KB, 59.1%) + framework scripts (1.1 KB) + class attributes (14.4 KB, 16.2%) account for the majority of non-text bytes.
- `/privacy` (**7.16%**, 5.9 KB visible text / 82.3 KB HTML): Next.js `__next_f` payload (48.7 KB, 59.1%) + framework scripts (1.1 KB) + class attributes (13.4 KB, 16.3%) account for the majority of non-text bytes.
