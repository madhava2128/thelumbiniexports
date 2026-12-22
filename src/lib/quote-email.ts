import { Resend } from "resend";
import { stones } from "@/content/stones";
import {
  quantityUnits,
  thicknessOptions,
  sizeChoices,
  deliveryChoices,
} from "@/content/quote-options";
import { type QuoteFormValues } from "@/lib/quote-schema";

export interface QuoteEnvCheckResult {
  ok: boolean;
  missing: string[];
  warnings: string[];
  config?: {
    resendApiKey: string;
    fromEmail: string;
    toEmail: string;
  };
}

const PLACEHOLDER_VALUE_RE =
  /^(?:|re_placeholder|re_your_api_key_here|your_.*)$/i;

function isUnconfiguredValue(val: string | undefined): boolean {
  if (!val) return true;
  const trimmed = val.trim();
  if (!trimmed) return true;
  return (
    PLACEHOLDER_VALUE_RE.test(trimmed) ||
    trimmed.toLowerCase().includes("your_api_key") ||
    trimmed.toLowerCase().includes("your-domain")
  );
}

/**
 * Validates required server environment variables for `/api/quote` without printing any values.
 */
export function checkQuoteEnvironment(): QuoteEnvCheckResult {
  const resendApiKey = process.env.RESEND_API_KEY?.trim() || "";
  const fromEmail = process.env.QUOTE_FROM_EMAIL?.trim() || "";
  const toEmail = process.env.QUOTE_TO_EMAIL?.trim() || "";
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "";

  const missing: string[] = [];
  const warnings: string[] = [];

  if (isUnconfiguredValue(resendApiKey)) {
    missing.push("RESEND_API_KEY");
  }
  if (isUnconfiguredValue(fromEmail)) {
    missing.push("QUOTE_FROM_EMAIL");
  }
  if (isUnconfiguredValue(toEmail)) {
    missing.push("QUOTE_TO_EMAIL");
  }

  if (isUnconfiguredValue(siteUrl)) {
    warnings.push("NEXT_PUBLIC_SITE_URL is not set");
  }

  if (fromEmail && fromEmail.toLowerCase().includes("onboarding@resend.dev")) {
    warnings.push(
      "QUOTE_FROM_EMAIL uses Resend sandbox onboarding@resend.dev, which only delivers to the Resend account owner; verify your sending domain in Resend and set a domain address."
    );
  }

  if (missing.length > 0) {
    return { ok: false, missing, warnings };
  }

  return {
    ok: true,
    missing: [],
    warnings,
    config: {
      resendApiKey,
      fromEmail,
      toEmail,
    },
  };
}

/**
 * Logs missing environment variable names at server startup without revealing values or secrets.
 */
export function logQuoteEnvOnStartup(): void {
  const result = checkQuoteEnvironment();
  if (!result.ok) {
    console.error(
      `[quote-config] Missing or placeholder required environment variable(s) for /api/quote: ${result.missing.join(", ")}`
    );
  }
  for (const warn of result.warnings) {
    console.warn(`[quote-config] ${warn}`);
  }
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHeaderValue(input: string): string {
  return input.replace(/[\r\n]+/g, " ").trim();
}

function getStoneLabel(slug: string): string {
  const found = stones.find((s) => s.slug === slug);
  return found ? found.name : slug;
}

function getUnitLabel(unitId: string): string {
  const found = quantityUnits.find((u) => u.id === unitId);
  return found ? found.label : unitId;
}

function getThicknessLabel(thicknessId: string): string {
  const found = thicknessOptions.find((t) => t.id === thicknessId);
  return found && found.description
    ? `${found.label} - ${found.description}`
    : found
    ? found.label
    : thicknessId;
}

function getSizeLabel(sizeId: string): string {
  const found = sizeChoices.find((s) => s.id === sizeId);
  return found ? found.label : sizeId;
}

function getDeliveryLabel(deliveryId: string): string {
  const found = deliveryChoices.find((d) => d.id === deliveryId);
  return found && found.description
    ? `${found.label} - ${found.description}`
    : found
    ? found.label
    : deliveryId;
}

export interface BuiltQuoteEmail {
  subject: string;
  replyTo: string;
  text: string;
  html: string;
}

export function buildQuoteEmail(
  data: QuoteFormValues,
  options?: { subjectPrefix?: string }
): BuiltQuoteEmail {
  const stoneDisplay = getStoneLabel(data.stone);
  const unitDisplay = getUnitLabel(data.unit);
  const thicknessDisplay = getThicknessLabel(data.thickness);
  const sizeDisplay = getSizeLabel(data.size);
  const deliveryDisplay = getDeliveryLabel(data.delivery);
  const finishDisplay = data.finish || "Standard / As specified";

  const prefix = options?.subjectPrefix ? `${options.subjectPrefix} ` : "";
  const subject = sanitizeHeaderValue(
    `${prefix}Quote request: ${stoneDisplay} - ${data.name}`
  );
  const replyTo = sanitizeHeaderValue(data.email);

  const text = `
NEW GRANITE QUOTE REQUEST - THE LUMBINI EXPORTS
============================================================

REQUIREMENT:
Granite Variety:  ${stoneDisplay}
Surface Finish:   ${finishDisplay}
Quantity:         ${data.quantity} ${unitDisplay}
Thickness:        ${thicknessDisplay}
Cut / Format:     ${sizeDisplay}${data.customSize ? `\nCustom Size:      ${data.customSize}` : ""}
Delivery Terms:   ${deliveryDisplay}${data.destination ? `\nDestination:      ${data.destination}` : ""}

CLIENT DETAILS:
Name:             ${data.name}
Company:          ${data.company}
Email:            ${data.email}
Phone:            ${data.phone || "Not provided"}
Country:          ${data.country}

MESSAGE:
${data.message ? data.message : "No additional notes provided."}

Submitted at: ${new Date().toISOString()}
`.trim();

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(subject)}</title>
</head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;background-color:#f7f6f2;color:#252827;margin:0;padding:24px;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;margin:0 auto;background-color:#ffffff;border:1px solid #e2ddd5;">
    <tr>
      <td style="background-color:#252827;padding:20px 24px;border-bottom:2px solid #b89555;">
        <p style="margin:0;color:#b89555;font-size:11px;text-transform:uppercase;letter-spacing:1.4px;font-weight:600;">The Lumbini Exports</p>
        <h1 style="margin:4px 0 0 0;color:#f3f0e8;font-size:20px;font-weight:500;">${escapeHtml(subject)}</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px;">
        <h2 style="font-size:13px;text-transform:uppercase;letter-spacing:1px;color:#53645a;margin:0 0 10px 0;border-bottom:1px solid #e2ddd5;padding-bottom:6px;">1. Granite Requirement</h2>
        <table width="100%" cellpadding="4" cellspacing="0" style="font-size:14px;margin-bottom:20px;">
          <tr><td width="35%" style="color:#5c6162;"><strong>Granite:</strong></td><td>${escapeHtml(stoneDisplay)}</td></tr>
          <tr><td style="color:#5c6162;"><strong>Finish:</strong></td><td>${escapeHtml(finishDisplay)}</td></tr>
          <tr><td style="color:#5c6162;"><strong>Quantity:</strong></td><td>${escapeHtml(`${data.quantity} ${unitDisplay}`)}</td></tr>
          <tr><td style="color:#5c6162;"><strong>Thickness:</strong></td><td>${escapeHtml(thicknessDisplay)}</td></tr>
          <tr><td style="color:#5c6162;"><strong>Size / Format:</strong></td><td>${escapeHtml(sizeDisplay)}</td></tr>
          ${
            data.customSize
              ? `<tr><td style="color:#5c6162;"><strong>Custom Dimensions:</strong></td><td>${escapeHtml(data.customSize)}</td></tr>`
              : ""
          }
          <tr><td style="color:#5c6162;"><strong>Delivery Terms:</strong></td><td>${escapeHtml(deliveryDisplay)}</td></tr>
          ${
            data.destination
              ? `<tr><td style="color:#5c6162;"><strong>Destination Port / City:</strong></td><td>${escapeHtml(data.destination)}</td></tr>`
              : ""
          }
        </table>

        <h2 style="font-size:13px;text-transform:uppercase;letter-spacing:1px;color:#53645a;margin:0 0 10px 0;border-bottom:1px solid #e2ddd5;padding-bottom:6px;">2. Contact Details</h2>
        <table width="100%" cellpadding="4" cellspacing="0" style="font-size:14px;margin-bottom:20px;">
          <tr><td width="35%" style="color:#5c6162;"><strong>Name:</strong></td><td>${escapeHtml(data.name)}</td></tr>
          <tr><td style="color:#5c6162;"><strong>Company:</strong></td><td>${escapeHtml(data.company)}</td></tr>
          <tr><td style="color:#5c6162;"><strong>Email:</strong></td><td><a href="mailto:${encodeURIComponent(data.email)}" style="color:#8a6a2e;">${escapeHtml(data.email)}</a></td></tr>
          <tr><td style="color:#5c6162;"><strong>Phone:</strong></td><td>${escapeHtml(data.phone || "Not provided")}</td></tr>
          <tr><td style="color:#5c6162;"><strong>Country:</strong></td><td>${escapeHtml(data.country)}</td></tr>
        </table>

        <h2 style="font-size:13px;text-transform:uppercase;letter-spacing:1px;color:#53645a;margin:0 0 10px 0;border-bottom:1px solid #e2ddd5;padding-bottom:6px;">3. Project Message</h2>
        <p style="margin:0;padding:12px;background-color:#f9f8f5;border:1px solid #e2ddd5;font-size:14px;line-height:1.5;white-space:pre-wrap;">${data.message ? escapeHtml(data.message) : "No additional notes provided."}</p>
      </td>
    </tr>
  </table>
</body>
</html>`.trim();

  return { subject, replyTo, text, html };
}

export async function sendQuoteEmail(
  data: QuoteFormValues,
  options?: { subjectPrefix?: string }
): Promise<{ ok: true; id?: string } | { ok: false; status: number; error: string }> {
  const env = checkQuoteEnvironment();
  if (!env.ok || !env.config) {
    console.error(
      `[api/quote] Configuration error: missing required environment variable(s): ${env.missing.join(", ")}`
    );
    return {
      ok: false,
      status: 500,
      error:
        "Our online quote form is temporarily unavailable because email delivery is not configured on the server.",
    };
  }

  for (const warn of env.warnings) {
    console.warn(`[api/quote] ${warn}`);
  }

  const emailPayload = buildQuoteEmail(data, options);
  const resend = new Resend(env.config.resendApiKey);

  try {
    const { data: sent, error } = await resend.emails.send({
      from: env.config.fromEmail,
      to: [env.config.toEmail],
      replyTo: emailPayload.replyTo,
      subject: emailPayload.subject,
      text: emailPayload.text,
      html: emailPayload.html,
    });

    if (error) {
      console.error("[api/quote] Resend send failed:", {
        name: error.name,
        message: error.message,
      });
      return {
        ok: false,
        status: 500,
        error:
          "We could not deliver your quote request automatically. Please use the direct email or WhatsApp option below.",
      };
    }

    return { ok: true, id: sent?.id };
  } catch (err) {
    console.error("[api/quote] Unexpected Resend dispatch failure:", {
      message: err instanceof Error ? err.message : "Unknown error",
    });
    return {
      ok: false,
      status: 500,
      error:
        "We could not deliver your quote request automatically. Please use the direct email or WhatsApp option below.",
    };
  }
}
