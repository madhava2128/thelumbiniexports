import fs from "node:fs";
import path from "node:path";

/**
 * Server-only helper to format the file size of a certificate PDF in `public/`.
 */
export function getCertificatePdfSizeLabel(pdfPublicPath?: string): string | undefined {
  if (!pdfPublicPath) return undefined;
  const rel = pdfPublicPath.replace(/^\/+/, "");
  const fullPath = path.join(process.cwd(), "public", rel);
  if (!fs.existsSync(fullPath)) {
    return undefined;
  }
  const bytes = fs.statSync(fullPath).size;
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${Math.round(kb)} KB`;
  }
  return `${(kb / 1024).toFixed(1)} MB`;
}
