/**
 * Image processing script for certificate scans: scripts/process-certificates.mjs
 *
 * Reads raw scans (JPEG/PNG/WebP) from `originals/certificates/` (and any raw non-processed
 * images placed directly in `public/certificates/`), strips EXIF metadata, and outputs:
 * - Viewer image: `public/certificates/<slug>-viewer.webp` (max 1600px long side, < 300 KB)
 * - Thumbnail image: `public/certificates/<slug>-thumb.webp` (max 480px long side, < 300 KB)
 */

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const ORIGINALS_DIR = path.join(ROOT, "originals", "certificates");
const PUBLIC_DIR = path.join(ROOT, "public", "certificates");

const MAX_BYTES = 300 * 1024; // 300 KB
const VIEWER_MAX_DIM = 1600;
const THUMB_MAX_DIM = 480;
const SUPPORTED_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

async function encodeUnderLimit(pipelineBuilder, maxBytes) {
  for (const quality of [85, 78, 70, 60, 50, 40]) {
    const { data, info } = await pipelineBuilder()
      .webp({ quality, effort: 5 })
      .toBuffer({ resolveWithObject: true });

    if (data.length <= maxBytes || quality === 40) {
      return { data, info, quality };
    }
  }
}

async function processFile(inputPath, slug) {
  const viewerOut = path.join(PUBLIC_DIR, `${slug}-viewer.webp`);
  const thumbOut = path.join(PUBLIC_DIR, `${slug}-thumb.webp`);

  const viewer = await encodeUnderLimit(
    () =>
      sharp(inputPath)
        .rotate()
        .resize({
          width: VIEWER_MAX_DIM,
          height: VIEWER_MAX_DIM,
          fit: "inside",
          withoutEnlargement: true,
        }),
    MAX_BYTES
  );

  const thumb = await encodeUnderLimit(
    () =>
      sharp(inputPath)
        .rotate()
        .resize({
          width: THUMB_MAX_DIM,
          height: THUMB_MAX_DIM,
          fit: "inside",
          withoutEnlargement: true,
        }),
    MAX_BYTES
  );

  fs.writeFileSync(viewerOut, viewer.data);
  fs.writeFileSync(thumbOut, thumb.data);

  const viewerKb = (viewer.data.length / 1024).toFixed(1);
  const thumbKb = (thumb.data.length / 1024).toFixed(1);

  if (viewer.data.length > MAX_BYTES || thumb.data.length > MAX_BYTES) {
    throw new Error(`Processed image for "${slug}" exceeds 300 KB limit.`);
  }

  console.log(
    `Processed "${slug}":\n` +
      `  viewer: /certificates/${slug}-viewer.webp (${viewer.info.width}x${viewer.info.height}, ${viewerKb} KB, q=${viewer.quality}, EXIF stripped)\n` +
      `  thumb:  /certificates/${slug}-thumb.webp (${thumb.info.width}x${thumb.info.height}, ${thumbKb} KB, q=${thumb.quality}, EXIF stripped)`
  );

  return {
    slug,
    viewerWidth: viewer.info.width,
    viewerHeight: viewer.info.height,
    viewerKb: Number(viewerKb),
    thumbWidth: thumb.info.width,
    thumbHeight: thumb.info.height,
    thumbKb: Number(thumbKb),
  };
}

async function main() {
  fs.mkdirSync(PUBLIC_DIR, { recursive: true });

  const inputs = new Map();

  if (fs.existsSync(ORIGINALS_DIR)) {
    for (const file of fs.readdirSync(ORIGINALS_DIR).sort()) {
      const ext = path.extname(file).toLowerCase();
      if (!SUPPORTED_EXTS.has(ext)) continue;
      const slug = path.basename(file, ext).toLowerCase().replace(/[^a-z0-9-]+/g, "-");
      inputs.set(slug, path.join(ORIGINALS_DIR, file));
    }
  }

  if (fs.existsSync(PUBLIC_DIR)) {
    for (const file of fs.readdirSync(PUBLIC_DIR).sort()) {
      const ext = path.extname(file).toLowerCase();
      if (!SUPPORTED_EXTS.has(ext)) continue;
      if (file.endsWith("-viewer.webp") || file.endsWith("-thumb.webp")) continue;
      const slug = path.basename(file, ext).toLowerCase().replace(/[^a-z0-9-]+/g, "-");
      if (!inputs.has(slug)) {
        inputs.set(slug, path.join(PUBLIC_DIR, file));
      }
    }
  }

  if (inputs.size === 0) {
    console.log("No certificate scans found to process.");
    return;
  }

  for (const [slug, inputPath] of inputs.entries()) {
    await processFile(inputPath, slug);
  }

  console.log(
    "\nREMINDER: Owner must confirm personal details (occupier address, officer names, QR codes) are blurred/reviewed before setting publish: true."
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
