import { siteConfig } from "./site";

export interface CertificateEntry {
  id: string;
  title: string;
  issuedBy: string;
  documentNumber?: string;
  issuedOn?: string;
  validUntil?: string;
  showExpired?: boolean;
  holderName: string;
  summary: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  thumbnail: string;
  thumbnailWidth: number;
  thumbnailHeight: number;
  imageAlt: string;
  pdf?: string;
  publish: boolean;
}

/**
 * Official company registrations and certificates for The Lumbini Exports.
 *
 * IMPORTANT:
 * - Every entry starts with `publish: false` until the owner verifies all numbers,
 *   dates, and personal-detail redactions against the original documents.
 * - GSTIN is read from `siteConfig.gstNumber` in `src/content/site.ts` only.
 */
export const certificates: CertificateEntry[] = [
  {
    id: "factory-licence-form-4",
    title: "Licence to work a Factory (Form No. 4)",
    issuedBy: "Government of Telangana",
    documentNumber: "109572",
    issuedOn: "2023-04-13",
    holderName: "M/s. The Lumbini Exports",
    summary:
      "Factory licence (Form No. 4) prescribed under Rule 4(4) of the Factories Act, 1948 for the Elkathurthy, Hanamkonda unit.",
    image: "/certificates/factory-licence-form-4-viewer.webp",
    imageWidth: 1130,
    imageHeight: 1600,
    thumbnail: "/certificates/factory-licence-form-4-thumb.webp",
    thumbnailWidth: 339,
    thumbnailHeight: 480,
    imageAlt:
      "Scanned copy of the Government of Telangana Form No. 4 Licence to work a Factory for M/s. The Lumbini Exports",
    publish: false,
  },
  {
    id: "gst-registration-certificate",
    title: "Registration Certificate (Form GST REG-06)",
    issuedBy: "Government of India",
    // Read from site.ts only; owner must verify against the printed GSTIN on the scan (36AASFT5150G1ZV vs site.ts 36AASFT5150GIZV).
    documentNumber: siteConfig.gstNumber,
    issuedOn: "2022-01-06",
    holderName: "THE LUMBINI EXPORTS",
    summary:
      "Goods and Services Tax registration certificate (Form GST REG-06) issued for The Lumbini Exports.",
    image: "/certificates/gst-registration-certificate-viewer.webp",
    imageWidth: 1006,
    imageHeight: 1280,
    thumbnail: "/certificates/gst-registration-certificate-thumb.webp",
    thumbnailWidth: 377,
    thumbnailHeight: 480,
    imageAlt:
      "Scanned copy of the Government of India Form GST REG-06 Registration Certificate for The Lumbini Exports",
    publish: false,
  },
];
