# Text-to-Code Ratio & Markup Bloat Report

Measured against raw SSR HTML from production server (`http://localhost:3099`).

## 1. Before vs. After Summary

| Route | Before HTML | Before Text | Before Ratio | After HTML | After Text | After Ratio | Delta |
|:---|---:|---:|---:|---:|---:|---:|---:|
| `/` | 152.4 KB | 6.3 KB | 4.16% | 132.5 KB | 6.3 KB | 4.79% | +0.63 pp |
| `/company` | 127.9 KB | 7.2 KB | 5.60% | 115.0 KB | 7.2 KB | 6.23% | +0.63 pp |
| `/collection` | 115.4 KB | 5.8 KB | 5.04% | 93.8 KB | 5.8 KB | 6.19% | +1.15 pp |
| `/granite-comparison` | 91.4 KB | 5.6 KB | 6.13% | 82.5 KB | 5.6 KB | 6.81% | +0.68 pp |
| `/collection/tan-brown` | 132.6 KB | 6.2 KB | 4.70% | 115.6 KB | 6.2 KB | 5.40% | +0.70 pp |
| `/collection/peacock-brown` | 133.3 KB | 6.3 KB | 4.75% | 116.3 KB | 6.3 KB | 5.44% | +0.69 pp |
| `/collection/royal-blue` | 132.5 KB | 6.2 KB | 4.69% | 115.5 KB | 6.2 KB | 5.38% | +0.69 pp |
| `/collection/safari-blue` | 132.7 KB | 6.2 KB | 4.68% | 115.7 KB | 6.2 KB | 5.37% | +0.69 pp |
| `/collection/honey-blue` | 132.6 KB | 6.2 KB | 4.70% | 115.6 KB | 6.2 KB | 5.39% | +0.69 pp |
| `/collection/lapotra` | 131.8 KB | 5.9 KB | 4.46% | 115.0 KB | 5.9 KB | 5.11% | +0.65 pp |
| `/collection/flaming` | 131.2 KB | 5.9 KB | 4.46% | 114.4 KB | 5.9 KB | 5.11% | +0.65 pp |
| `/infrastructure` | 129.8 KB | 5.8 KB | 4.46% | 118.0 KB | 5.8 KB | 4.91% | +0.45 pp |
| `/infrastructure/quality-inspection` | 88.5 KB | 4.2 KB | 4.69% | 79.5 KB | 4.2 KB | 5.22% | +0.53 pp |
| `/get-quote` | 108.6 KB | 4.4 KB | 4.07% | 93.9 KB | 4.4 KB | 4.70% | +0.63 pp |
| `/terms` | 91.7 KB | 6.9 KB | 7.55% | 84.0 KB | 6.9 KB | 8.24% | +0.69 pp |
| `/privacy` | 85.4 KB | 5.8 KB | 6.73% | 77.9 KB | 5.8 KB | 7.38% | +0.65 pp |
| `/site-map` | 86.6 KB | 2.7 KB | 3.08% | 78.4 KB | 2.7 KB | 3.40% | +0.32 pp |

## 2. Current HTML Size Breakdown

| Route | Total HTML | Visible Text | Ratio | Next.js RSC (`__next_f`) | Class Attrs | Inline SVG (count) | JSON-LD | Other Scripts | Base64 |
|:---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | 132.5 KB | 6.3 KB | **4.79%** | 69.0 KB (52.1%) | 25.1 KB (18.9%) | 0.9 KB (9) | 1.3 KB | 1.0 KB | 0.0 KB |
| `/company` | 115.0 KB | 7.2 KB | **6.23%** | 65.3 KB (56.8%) | 23.8 KB (20.7%) | 0.6 KB (6) | 1.1 KB | 1.0 KB | 0.0 KB |
| `/collection` | 93.8 KB | 5.8 KB | **6.19%** | 45.0 KB (47.9%) | 17.7 KB (18.9%) | 0.6 KB (6) | 1.3 KB | 1.0 KB | 0.0 KB |
| `/granite-comparison` | 82.5 KB | 5.6 KB | **6.81%** | 47.7 KB (57.8%) | 15.3 KB (18.6%) | 0.6 KB (6) | 0.4 KB | 1.0 KB | 0.0 KB |
| `/collection/tan-brown` | 115.6 KB | 6.2 KB | **5.40%** | 56.0 KB (48.4%) | 21.6 KB (18.7%) | 0.7 KB (7) | 1.3 KB | 1.0 KB | 0.0 KB |
| `/collection/peacock-brown` | 116.3 KB | 6.3 KB | **5.44%** | 56.1 KB (48.3%) | 21.6 KB (18.6%) | 0.7 KB (7) | 1.4 KB | 1.0 KB | 0.0 KB |
| `/collection/royal-blue` | 115.5 KB | 6.2 KB | **5.38%** | 55.8 KB (48.3%) | 21.6 KB (18.7%) | 0.7 KB (7) | 1.3 KB | 1.0 KB | 0.0 KB |
| `/collection/safari-blue` | 115.7 KB | 6.2 KB | **5.37%** | 55.9 KB (48.3%) | 21.6 KB (18.7%) | 0.7 KB (7) | 1.3 KB | 1.0 KB | 0.0 KB |
| `/collection/honey-blue` | 115.6 KB | 6.2 KB | **5.39%** | 55.9 KB (48.3%) | 21.6 KB (18.7%) | 0.7 KB (7) | 1.3 KB | 1.0 KB | 0.0 KB |
| `/collection/lapotra` | 115.0 KB | 5.9 KB | **5.11%** | 55.8 KB (48.5%) | 21.6 KB (18.7%) | 0.7 KB (7) | 1.3 KB | 1.0 KB | 0.0 KB |
| `/collection/flaming` | 114.4 KB | 5.9 KB | **5.11%** | 55.7 KB (48.7%) | 21.6 KB (18.8%) | 0.7 KB (7) | 1.3 KB | 1.0 KB | 0.0 KB |
| `/infrastructure` | 118.0 KB | 5.8 KB | **4.91%** | 62.8 KB (53.2%) | 21.3 KB (18.0%) | 0.6 KB (6) | 0.3 KB | 1.0 KB | 0.0 KB |
| `/infrastructure/quality-inspection` | 79.5 KB | 4.2 KB | **5.22%** | 43.6 KB (54.8%) | 13.5 KB (17.0%) | 0.6 KB (6) | 0.5 KB | 1.0 KB | 0.0 KB |
| `/get-quote` | 93.9 KB | 4.4 KB | **4.70%** | 40.3 KB (43.0%) | 22.0 KB (23.4%) | 1.0 KB (8) | 0.3 KB | 1.1 KB | 0.0 KB |
| `/terms` | 84.0 KB | 6.9 KB | **8.24%** | 48.5 KB (57.7%) | 14.8 KB (17.6%) | 0.6 KB (6) | 0.3 KB | 1.0 KB | 0.0 KB |
| `/privacy` | 77.9 KB | 5.8 KB | **7.38%** | 45.0 KB (57.7%) | 13.8 KB (17.8%) | 0.6 KB (6) | 0.3 KB | 1.0 KB | 0.0 KB |
| `/site-map` | 78.4 KB | 2.7 KB | **3.40%** | 45.0 KB (57.4%) | 17.6 KB (22.4%) | 0.6 KB (6) | 0.3 KB | 1.0 KB | 0.0 KB |

## 3. Notes on Pages Below 10%

In Next.js App Router SSR responses, the `self.__next_f` React Server Component (RSC) flight payload, `<script src>` chunk manifest, and Tailwind responsive utility classes are emitted alongside the rendered HTML. Rather than padding pages with hidden text or stripping visible content/structured data:

- `/` (**4.79%**, 6.3 KB visible text / 132.5 KB HTML): Next.js `__next_f` payload (69.0 KB, 52.1%) + framework scripts (1.0 KB) + class attributes (25.1 KB, 18.9%) account for the majority of non-text bytes.
- `/company` (**6.23%**, 7.2 KB visible text / 115.0 KB HTML): Next.js `__next_f` payload (65.3 KB, 56.8%) + framework scripts (1.0 KB) + class attributes (23.8 KB, 20.7%) account for the majority of non-text bytes.
- `/collection` (**6.19%**, 5.8 KB visible text / 93.8 KB HTML): Next.js `__next_f` payload (45.0 KB, 47.9%) + framework scripts (1.0 KB) + class attributes (17.7 KB, 18.9%) account for the majority of non-text bytes.
- `/granite-comparison` (**6.81%**, 5.6 KB visible text / 82.5 KB HTML): Next.js `__next_f` payload (47.7 KB, 57.8%) + framework scripts (1.0 KB) + class attributes (15.3 KB, 18.6%) account for the majority of non-text bytes.
- `/collection/tan-brown` (**5.40%**, 6.2 KB visible text / 115.6 KB HTML): Next.js `__next_f` payload (56.0 KB, 48.4%) + framework scripts (1.0 KB) + class attributes (21.6 KB, 18.7%) account for the majority of non-text bytes.
- `/collection/peacock-brown` (**5.44%**, 6.3 KB visible text / 116.3 KB HTML): Next.js `__next_f` payload (56.1 KB, 48.3%) + framework scripts (1.0 KB) + class attributes (21.6 KB, 18.6%) account for the majority of non-text bytes.
- `/collection/royal-blue` (**5.38%**, 6.2 KB visible text / 115.5 KB HTML): Next.js `__next_f` payload (55.8 KB, 48.3%) + framework scripts (1.0 KB) + class attributes (21.6 KB, 18.7%) account for the majority of non-text bytes.
- `/collection/safari-blue` (**5.37%**, 6.2 KB visible text / 115.7 KB HTML): Next.js `__next_f` payload (55.9 KB, 48.3%) + framework scripts (1.0 KB) + class attributes (21.6 KB, 18.7%) account for the majority of non-text bytes.
- `/collection/honey-blue` (**5.39%**, 6.2 KB visible text / 115.6 KB HTML): Next.js `__next_f` payload (55.9 KB, 48.3%) + framework scripts (1.0 KB) + class attributes (21.6 KB, 18.7%) account for the majority of non-text bytes.
- `/collection/lapotra` (**5.11%**, 5.9 KB visible text / 115.0 KB HTML): Next.js `__next_f` payload (55.8 KB, 48.5%) + framework scripts (1.0 KB) + class attributes (21.6 KB, 18.7%) account for the majority of non-text bytes.
- `/collection/flaming` (**5.11%**, 5.9 KB visible text / 114.4 KB HTML): Next.js `__next_f` payload (55.7 KB, 48.7%) + framework scripts (1.0 KB) + class attributes (21.6 KB, 18.8%) account for the majority of non-text bytes.
- `/infrastructure` (**4.91%**, 5.8 KB visible text / 118.0 KB HTML): Next.js `__next_f` payload (62.8 KB, 53.2%) + framework scripts (1.0 KB) + class attributes (21.3 KB, 18.0%) account for the majority of non-text bytes.
- `/infrastructure/quality-inspection` (**5.22%**, 4.2 KB visible text / 79.5 KB HTML): Next.js `__next_f` payload (43.6 KB, 54.8%) + framework scripts (1.0 KB) + class attributes (13.5 KB, 17.0%) account for the majority of non-text bytes.
- `/get-quote` (**4.70%**, 4.4 KB visible text / 93.9 KB HTML): Next.js `__next_f` payload (40.3 KB, 43.0%) + framework scripts (1.1 KB) + class attributes (22.0 KB, 23.4%) account for the majority of non-text bytes.
- `/terms` (**8.24%**, 6.9 KB visible text / 84.0 KB HTML): Next.js `__next_f` payload (48.5 KB, 57.7%) + framework scripts (1.0 KB) + class attributes (14.8 KB, 17.6%) account for the majority of non-text bytes.
- `/privacy` (**7.38%**, 5.8 KB visible text / 77.9 KB HTML): Next.js `__next_f` payload (45.0 KB, 57.7%) + framework scripts (1.0 KB) + class attributes (13.8 KB, 17.8%) account for the majority of non-text bytes.
- `/site-map` (**3.40%**, 2.7 KB visible text / 78.4 KB HTML): Next.js `__next_f` payload (45.0 KB, 57.4%) + framework scripts (1.0 KB) + class attributes (17.6 KB, 22.4%) account for the majority of non-text bytes.
