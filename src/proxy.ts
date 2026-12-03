import { NextResponse, type NextRequest } from "next/server";
import { isProductionEnvironment } from "@/lib/routes";

/**
 * Runtime request proxy:
 * - On non-production hosts (preview, staging, local override), adds `X-Robots-Tag: noindex`
 *   to every response so search engines never index non-production deployments.
 * - On production, passes all crawler and visitor requests through without restriction.
 */
export function proxy(request: NextRequest) {
  const response = NextResponse.next();

  if (request.nextUrl.pathname === "/robots.txt") {
    response.headers.set("Content-Type", "text/plain; charset=utf-8");
  }

  if (!isProductionEnvironment()) {
    response.headers.set("X-Robots-Tag", "noindex");
  }

  return response;
}
