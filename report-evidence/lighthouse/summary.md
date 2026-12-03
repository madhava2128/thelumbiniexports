# Lighthouse Audit Summary Report

- **Date:** 2026-11-01
- **Testing Machine:** Apple Silicon (macOS Darwin arm64)
- **Local Server:** Next.js Production Build (`next start` on port 3000)
- **Live Server:** Production Deployment (`https://www.thelumbiniexports.in/` on Vercel)
- **Runs:** 3 consecutive runs per page & mode (median score reported)
- **Desktop Throttling:** 10 Mbps throughput, 40ms RTT, 1x CPU slowdown, 1440x900 viewport
- **Mobile Throttling:** Lighthouse Default Simulated 4G Throttling, 390x844 @2x viewport

## 1. Local Production Server Scores

| Page | Mode | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|
| **Home** | desktop | **100** | **96** | **100** | **100** | 0.7 s | 0 | 0 ms |
| **Home** | mobile | **93** | **96** | **100** | **100** | 3.2 s | 0 | 20 ms |
| **Collection** | desktop | **100** | **95** | **100** | **100** | 0.7 s | 0 | 0 ms |
| **Collection** | mobile | **92** | **95** | **100** | **100** | 3.4 s | 0 | 20 ms |
| **Stone (Tan Brown)** | desktop | **100** | **96** | **100** | **100** | 0.7 s | 0 | 0 ms |
| **Stone (Tan Brown)** | mobile | **97** | **96** | **100** | **100** | 2.6 s | 0 | 20 ms |
| **Infrastructure** | desktop | **100** | **96** | **100** | **100** | 0.7 s | 0 | 0 ms |
| **Infrastructure** | mobile | **98** | **96** | **100** | **100** | 2.5 s | 0 | 20 ms |
| **Request a Quote** | desktop | **100** | **96** | **100** | **100** | 0.6 s | 0 | 0 ms |
| **Request a Quote** | mobile | **98** | **96** | **100** | **100** | 2.5 s | 0 | 20 ms |

## 2. Live Production Server Scores (thelumbiniexports.in)

| Page | Mode | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|
| **Home** | desktop | **100** | **96** | **100** | **100** | 0.5 s | 0 | 0 ms |
| **Home** | mobile | **98** | **96** | **100** | **100** | 2.3 s | 0 | 10 ms |
| **Collection** | desktop | **100** | **95** | **100** | **100** | 0.5 s | 0 | 0 ms |
| **Collection** | mobile | **99** | **95** | **100** | **100** | 2.2 s | 0 | 20 ms |
| **Stone (Tan Brown)** | desktop | **100** | **96** | **100** | **100** | 0.5 s | 0 | 0 ms |
| **Stone (Tan Brown)** | mobile | **99** | **96** | **100** | **100** | 2.0 s | 0 | 10 ms |
| **Infrastructure** | desktop | **100** | **96** | **100** | **100** | 0.5 s | 0 | 0 ms |
| **Infrastructure** | mobile | **100** | **96** | **100** | **100** | 1.8 s | 0 | 10 ms |
| **Request a Quote** | desktop | **100** | **96** | **100** | **100** | 0.5 s | 0 | 0 ms |
| **Request a Quote** | mobile | **97** | **96** | **100** | **100** | 2.6 s | 0 | 10 ms |
