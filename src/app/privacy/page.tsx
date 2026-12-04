import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/legal";
import { privacyContent } from "@/content/legal";
import { privacyFaqs } from "@/content/faqs";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata("privacy");

export default function PrivacyPage() {
  return <LegalPageLayout document={privacyContent} routePath="/privacy" faq={privacyFaqs} />;
}
