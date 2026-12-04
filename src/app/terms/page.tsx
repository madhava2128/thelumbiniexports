import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/legal";
import { termsContent } from "@/content/legal";
import { termsFaqs } from "@/content/faqs";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata("terms");

export default function TermsPage() {
  return <LegalPageLayout document={termsContent} routePath="/terms" faq={termsFaqs} />;
}
