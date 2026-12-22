import { NextRequest, NextResponse } from "next/server";
import { quoteSchema } from "@/lib/quote-schema";
import { sendQuoteEmail } from "@/lib/quote-email";

export const runtime = "nodejs";

// In-memory IP rate limit tracker
interface RateLimitEntry {
  count: number;
  resetAt: number;
}
const rateLimitMap = new Map<string, RateLimitEntry>();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 10;

function cleanupRateLimits(now: number) {
  for (const [ip, entry] of rateLimitMap.entries()) {
    if (entry.resetAt <= now) {
      rateLimitMap.delete(ip);
    }
  }
}

export async function POST(req: NextRequest) {
  try {
    const forwardedHeader = req.headers.get("x-forwarded-for");
    const ip =
      forwardedHeader?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    const now = Date.now();
    cleanupRateLimits(now);
    const existingLimit = rateLimitMap.get(ip);

    if (existingLimit && existingLimit.resetAt > now) {
      if (existingLimit.count >= MAX_REQUESTS_PER_WINDOW) {
        return NextResponse.json(
          {
            success: false,
            error:
              "Too many quote requests from this network. Please wait a few minutes and try again.",
          },
          { status: 429 }
        );
      }
      existingLimit.count += 1;
    } else {
      rateLimitMap.set(ip, {
        count: 1,
        resetAt: now + RATE_LIMIT_WINDOW_MS,
      });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid request payload. Please try again." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Missing quote request details." },
        { status: 400 }
      );
    }

    const payload = body as Record<string, unknown>;

    // Hidden honeypot field check (rejects bots cleanly without sending email)
    if (
      typeof payload.website_hp === "string" &&
      payload.website_hp.trim().length > 0
    ) {
      return NextResponse.json({
        success: true,
        message: "Your inquiry has been received.",
      });
    }

    // Strict Zod schema validation
    const parseResult = quoteSchema.safeParse(payload);
    if (!parseResult.success) {
      const flattened = parseResult.error.flatten();
      return NextResponse.json(
        {
          success: false,
          error: "Please check the highlighted fields and fix the errors shown.",
          fieldErrors: flattened.fieldErrors,
        },
        { status: 400 }
      );
    }

    const dispatch = await sendQuoteEmail(parseResult.data);
    if (!dispatch.ok) {
      return NextResponse.json(
        {
          success: false,
          error: dispatch.error,
        },
        { status: dispatch.status }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Quote request submitted successfully.",
      id: dispatch.id,
    });
  } catch (err) {
    console.error("[api/quote] Unexpected route error:", {
      message: err instanceof Error ? err.message : "Unknown error",
    });
    return NextResponse.json(
      {
        success: false,
        error:
          "An unexpected server error occurred while sending your request. Please try again.",
      },
      { status: 500 }
    );
  }
}
