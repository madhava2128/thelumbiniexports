import type { Redirect } from "next/dist/lib/load-custom-routes";

/**
 * Permanent HTTP 301 redirects for The Lumbini Exports.
 * Add entries here whenever an existing page slug is moved or renamed:
 * `{ source: "/old-path", destination: "/new-path", statusCode: 301 }`
 *
 * Do NOT add deleted stone/product URLs (such as marble, basalt, or Imperial Pink) here;
 * intentionally removed pages must continue returning HTTP 404.
 */
export const permanentRedirects: Redirect[] = [];
