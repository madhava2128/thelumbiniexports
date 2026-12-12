import { z } from "zod";
import { certificates, type CertificateEntry } from "@/content/certificates";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const CertificateSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1, "id is required")
    .regex(/^[a-z0-9-]+$/, "id must be a lowercase slug"),
  title: z.string().trim().min(1, "title is required"),
  issuedBy: z.string().trim().min(1, "issuedBy is required"),
  documentNumber: z.string().trim().min(1).optional(),
  issuedOn: z
    .string()
    .trim()
    .regex(ISO_DATE_RE, "issuedOn must be YYYY-MM-DD")
    .optional(),
  validUntil: z
    .string()
    .trim()
    .regex(ISO_DATE_RE, "validUntil must be YYYY-MM-DD")
    .optional(),
  showExpired: z.boolean().optional().default(false),
  holderName: z.string().trim().min(1, "holderName is required"),
  summary: z.string().trim().min(1, "summary is required"),
  image: z.string().trim().min(1, "image path is required"),
  imageWidth: z.number().int().positive(),
  imageHeight: z.number().int().positive(),
  thumbnail: z.string().trim().min(1, "thumbnail path is required"),
  thumbnailWidth: z.number().int().positive(),
  thumbnailHeight: z.number().int().positive(),
  imageAlt: z.string().trim().min(1, "imageAlt is required"),
  pdf: z.string().trim().min(1).optional(),
  publish: z.boolean().default(false),
});

export interface ValidatedCertificate extends CertificateEntry {
  isExpired: boolean;
}

export interface SkippedCertificate {
  id: string;
  reason: string;
}

export interface CertificateEvaluation {
  publishable: ValidatedCertificate[];
  skipped: SkippedCertificate[];
  expired: ValidatedCertificate[];
}

const PLACEHOLDER_RE = /\b(tbd|pending|lorem|ipsum)\b/i;

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Validates all entries in `src/content/certificates.ts` with Zod,
 * skips any entry missing required fields or containing placeholder text,
 * enforces `publish === true`, and handles expired `validUntil` dates.
 */
export function evaluateCertificates(
  entries: CertificateEntry[] = certificates
): CertificateEvaluation {
  const today = getTodayIsoDate();
  const publishable: ValidatedCertificate[] = [];
  const skipped: SkippedCertificate[] = [];
  const expired: ValidatedCertificate[] = [];
  const seenIds = new Set<string>();
  const seenAlts = new Set<string>();

  for (const raw of entries) {
    const idLabel = raw.id || "(missing-id)";
    const parsed = CertificateSchema.safeParse(raw);

    if (!parsed.success) {
      const reason = parsed.error.issues
        .map((issue) => `${issue.path.join(".") || "field"}: ${issue.message}`)
        .join("; ");
      skipped.push({ id: idLabel, reason });
      console.warn(`[certificates] Skipping "${idLabel}": ${reason}`);
      continue;
    }

    const cert = parsed.data;

    if (seenIds.has(cert.id)) {
      skipped.push({ id: cert.id, reason: "Duplicate certificate id" });
      console.warn(`[certificates] Skipping duplicate id "${cert.id}"`);
      continue;
    }
    seenIds.add(cert.id);

    if (seenAlts.has(cert.imageAlt)) {
      skipped.push({ id: cert.id, reason: "Duplicate imageAlt" });
      console.warn(`[certificates] Skipping "${cert.id}": duplicate imageAlt`);
      continue;
    }
    seenAlts.add(cert.imageAlt);

    const textFields = [
      cert.title,
      cert.issuedBy,
      cert.documentNumber || "",
      cert.holderName,
      cert.summary,
      cert.imageAlt,
    ];
    if (textFields.some((val) => PLACEHOLDER_RE.test(val))) {
      skipped.push({
        id: cert.id,
        reason: "Contains forbidden placeholder text (TBD/pending/lorem)",
      });
      console.warn(`[certificates] Skipping "${cert.id}": contains placeholder text`);
      continue;
    }

    if (!cert.publish) {
      skipped.push({ id: cert.id, reason: "publish is false (awaiting owner verification)" });
      continue;
    }

    const isExpired = Boolean(cert.validUntil && cert.validUntil < today);
    const validated: ValidatedCertificate = {
      ...cert,
      isExpired,
    };

    if (isExpired) {
      expired.push(validated);
      console.warn(
        `[certificates] Warning: "${cert.id}" expired on ${cert.validUntil}.`
      );
      if (!cert.showExpired) {
        skipped.push({
          id: cert.id,
          reason: `Expired on ${cert.validUntil} and showExpired is false`,
        });
        continue;
      }
    }

    publishable.push(validated);
  }

  return { publishable, skipped, expired };
}

export function getPublishableCertificates(): ValidatedCertificate[] {
  return evaluateCertificates().publishable;
}

export function formatCertificateDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) return isoDate;
  return `${day}/${month}/${year}`;
}
