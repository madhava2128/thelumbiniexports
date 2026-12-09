import { NextResponse, type NextRequest } from "next/server";
import {
  PRODUCTION_WWW_HOST,
  isProductionEnvironment,
} from "@/lib/site-url";

const INDEX_FILE_PATTERN = /^\/index(\.(html?|php))?$/i;
const INDEXNOW_KEY_PATH_PATTERN = /^\/([0-9a-f]{32})\.txt$/i;

/**
 * Attaches `X-Robots-Tag: noindex` header on non-production deployments.
 */
function applyEnvironmentHeaders(response: NextResponse): NextResponse {
  if (!isProductionEnvironment()) {
    response.headers.set("X-Robots-Tag", "noindex");
  }
  return response;
}

/**
 * Runtime request proxy:
 * 1. Dynamically serves `/${process.env.INDEXNOW_KEY}.txt` at the site root when configured.
 * 2. Issues single-hop 301 redirects for non-www apex -> www host in production, `/index*` -> `/`,
 *    trailing slashes (except `/`), and uppercase public page paths -> lowercase canonical paths.
 * 3. Adds `X-Robots-Tag: noindex` to all responses on non-production hosts and sets UTF-8 charset on `/robots.txt`.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // 1. Dynamic IndexNow key verification file served from env variable INDEXNOW_KEY
  const configuredIndexNowKey = process.env.INDEXNOW_KEY?.trim();
  if (
    configuredIndexNowKey &&
    /^[0-9a-fA-F]{32}$/.test(configuredIndexNowKey) &&
    INDEXNOW_KEY_PATH_PATTERN.test(pathname) &&
    pathname === `/${configuredIndexNowKey}.txt`
  ) {
    return applyEnvironmentHeaders(
      new NextResponse(configuredIndexNowKey, {
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "public, max-age=3600",
        },
      })
    );
  }

  // Skip internal Next.js assets, API endpoints, and verification credentials (case-sensitive IDs)
  const isInternalOrAsset =
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/verify");

  if (!isInternalOrAsset) {
    const requestHost = (request.headers.get("host") || "").split(":")[0].toLowerCase();
    const forwardedProto = (request.headers.get("x-forwarded-proto") || "")
      .split(",")[0]
      .trim()
      .toLowerCase();
    const isProdDomain =
      (requestHost === "thelumbiniexports.in" || requestHost === "www.thelumbiniexports.in") &&
      process.env.VERCEL_ENV !== "preview";
    const needsWwwOrHttpsRedirect =
      isProdDomain &&
      (requestHost === "thelumbiniexports.in" || forwardedProto === "http");

    let targetPath = pathname;

    // Normalize `/index`, `/index.html`, `/index.htm`, `/index.php` -> `/`
    if (INDEX_FILE_PATTERN.test(targetPath)) {
      targetPath = "/";
    } else {
      const hasFileExtension = /\.[a-z0-9]{1,8}$/i.test(targetPath);

      if (targetPath.length > 1 && targetPath.endsWith("/")) {
        targetPath = targetPath.replace(/\/+$/, "");
      }

      // Normalize uppercase route paths (preserve static files with extensions like BingSiteAuth.xml)
      if (!hasFileExtension && targetPath !== targetPath.toLowerCase()) {
        targetPath = targetPath.toLowerCase();
      }
    }

    const needsPathRedirect = targetPath !== pathname;

    if (needsWwwOrHttpsRedirect || needsPathRedirect) {
      const destinationUrl = needsWwwOrHttpsRedirect
        ? new URL(`${targetPath}${search}`, PRODUCTION_WWW_HOST)
        : new URL(`${targetPath}${search}`, request.url);

      return applyEnvironmentHeaders(NextResponse.redirect(destinationUrl, 301));
    }
  }

  const response = NextResponse.next();

  if (pathname === "/robots.txt") {
    response.headers.set("Content-Type", "text/plain; charset=utf-8");
  }

  return applyEnvironmentHeaders(response);
}
