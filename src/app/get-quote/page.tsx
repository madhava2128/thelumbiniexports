import type { Metadata } from "next";
import { Container, Section, Heading, Eyebrow, Breadcrumbs, StrongText } from "@/components/ui";
import { QuoteForm, QuoteContactCard } from "@/components/quote";
import { FaqSection } from "@/components/sections";
import { quoteFaqs } from "@/content/faqs";
import { quotePageContent } from "@/content/quote-options";
import { siteConfig } from "@/content/site";
import { type QuoteFormInput } from "@/lib/quote-schema";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata("get-quote");

interface GetQuotePageProps {
  searchParams: Promise<{
    stone?: string;
    stoneName?: string;
    finish?: string;
    quantity?: string;
    unit?: string;
    thickness?: string;
    size?: string;
    customSize?: string;
    delivery?: string;
    destination?: string;
  }>;
}

export default async function GetQuotePage({ searchParams }: GetQuotePageProps) {
  const params = await searchParams;

  const initialValues: Partial<QuoteFormInput> = {
    stone: params.stone,
    finish: params.finish,
    quantity: params.quantity,
    unit: params.unit,
    thickness: params.thickness,
    size: params.size,
    customSize: params.customSize,
    delivery: params.delivery,
    destination: params.destination,
  };

  return (
    <div className="flex-1">
      {/* 1. Page Header Band (Charcoal) */}
      <Section
        background="charcoal"
        spacing="default"
        className="border-b border-gold/20 hero-gradient-subtle"
      >
        <Container>
          <div className="max-w-3xl space-y-4">
            <Breadcrumbs path="/get-quote" variant="onDark" className="mb-2" />

            <Eyebrow accent="gold" withLine>
              Wholesale &amp; Export Inquiries
            </Eyebrow>
            <Heading variant="display" as="h1" className="text-ivory leading-tight">
              Request a Quote
            </Heading>
            <p className="type-body text-ivory/80 text-lg sm:text-xl font-normal leading-relaxed">
              <StrongText text={quotePageContent.headerIntro} />
            </p>
            <p className="type-body text-ivory/80 text-base sm:text-lg font-normal leading-relaxed">
              We prepare factory quotations for granite orders supplied {siteConfig.supplyArea} from our Telangana unit.
            </p>
          </div>
        </Container>
      </Section>

      {/* 2. Main Body: Form (Left) & Contact Card (Right) */}
      <Section
        background="ivory"
        spacing="spacious"
        className="overflow-x-clip overflow-y-visible"
      >
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Column: Server-Rendered Step 1 Quote Form */}
            <div className="lg:col-span-7">
              <QuoteForm initialValues={initialValues} />
            </div>

            {/* Right Column: Contact & Information Card (Sticky on Desktop) */}
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <QuoteContactCard />
            </div>
          </div>
        </Container>
      </Section>

      {/* 3. Quotation FAQs */}
      <FaqSection faq={quoteFaqs} background="ivory" />
    </div>
  );
}
