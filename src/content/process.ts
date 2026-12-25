import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

export const PROCESS_STEP_ORDER = [
  "yard-blocks",
  "cutting",
  "polishing",
  "lapotra-finish",
  "flame-finish",
  "quality-inspection",
  "packing",
  "loading",
  "rooftop-solar",
] as const;

export type ProcessStepId = (typeof PROCESS_STEP_ORDER)[number];

export const INFRASTRUCTURE_STEP_ORDER: readonly ProcessStepId[] = [
  "yard-blocks",
  "cutting",
  "polishing",
  "lapotra-finish",
  "flame-finish",
  "packing",
  "loading",
  "rooftop-solar",
];

export interface ProcessMediaItem {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

export interface ProcessVideoItem {
  src: string;
  poster: string;
  width: number;
  height: number;
  durationSeconds: number;
  description: string;
  hasSpeech?: boolean;
  captionsVtt?: string;
}

export interface ProcessStepLink {
  label: string;
  href: string;
}

export interface ProcessStep {
  id: ProcessStepId;
  title: string;
  summary: string;
  media: ProcessMediaItem[];
  video?: ProcessVideoItem;
  inspectionPoints?: string[];
  stoneLink?: ProcessStepLink;
}

export interface ProcessReportFile {
  filename: string;
  href: string;
  sizeLabel: string;
}

const processMediaSchema = z.object({
  src: z.string().startsWith("/media/process/"),
  alt: z.string().trim().min(5).max(125),
  caption: z.string().trim().min(3),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

const processVideoSchema = z
  .object({
    src: z.string().startsWith("/media/process/"),
    poster: z.string().startsWith("/media/process/"),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    durationSeconds: z.number().positive(),
    description: z.string().trim().min(10),
    hasSpeech: z.boolean().optional(),
    captionsVtt: z.string().startsWith("/media/process/").optional(),
  })
  .refine(
    (v) => !v.hasSpeech || Boolean(v.captionsVtt),
    "Self-hosted video with speech requires a captionsVtt track file"
  );

export const processStepSchema = z.object({
  id: z.enum(PROCESS_STEP_ORDER),
  title: z.string().trim().min(3),
  summary: z.string().trim().min(15),
  media: z.array(processMediaSchema).min(1),
  video: processVideoSchema.optional(),
  inspectionPoints: z.array(z.string().trim().min(5)).optional(),
  stoneLink: z
    .object({
      label: z.string().trim().min(2),
      href: z.string().startsWith("/collection/"),
    })
    .optional(),
});

const rawProcessSteps: ProcessStep[] = [];

// Validate structure and ensure all alt strings across supplied steps are unique
export const processSteps: ProcessStep[] = z
  .array(processStepSchema)
  .refine((steps) => {
    const alts = new Set<string>();
    for (const step of steps) {
      for (const item of step.media) {
        const norm = item.alt.trim().toLowerCase();
        if (alts.has(norm)) return false;
        alts.add(norm);
      }
    }
    return true;
  }, "Duplicate image alt text detected in processSteps")
  .parse(rawProcessSteps);

/**
 * Returns owner-supplied steps for `/infrastructure` in logical workflow order,
 * excluding any step that lacks a summary or at least one image.
 */
export function getAvailableInfrastructureSteps(): ProcessStep[] {
  const byId = new Map(processSteps.map((s) => [s.id, s]));
  return INFRASTRUCTURE_STEP_ORDER.map((id) => byId.get(id)).filter(
    (step): step is ProcessStep =>
      Boolean(step && step.summary.trim().length > 0 && step.media.length > 0)
  );
}

/**
 * Returns the owner-supplied `quality-inspection` step when complete (summary + >= 1 image).
 */
export function getQualityInspectionProcessStep(): ProcessStep | undefined {
  const found = processSteps.find((s) => s.id === "quality-inspection");
  if (!found || !found.summary.trim() || found.media.length === 0) {
    return undefined;
  }
  return found;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Discovers real client-supplied PDF test reports in `public/reports/`.
 */
export function getPublicTestReports(): ProcessReportFile[] {
  const reportsDir = path.join(process.cwd(), "public", "reports");
  if (!fs.existsSync(reportsDir)) return [];

  const entries = fs
    .readdirSync(reportsDir)
    .filter((file) => file.toLowerCase().endsWith(".pdf"))
    .sort();

  return entries.map((filename) => {
    const fullPath = path.join(reportsDir, filename);
    const stat = fs.statSync(fullPath);
    return {
      filename,
      href: `/reports/${encodeURIComponent(filename)}`,
      sizeLabel: formatFileSize(stat.size),
    };
  });
}
