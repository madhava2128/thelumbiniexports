import React from "react";
import Link from "next/link";
import { Container, Section, Heading, Eyebrow } from "@/components/ui";
import { type PageFaqConfig } from "@/content/faqs";

export interface FaqSectionProps {
  faq: PageFaqConfig;
  background?: "ivory" | "charcoal";
  id?: string;
}

/**
 * Visible, server-rendered FAQ section with inline internal links.
 * Renders semantic HTML (no restricted FAQPage JSON-LD and no hidden accordion text).
 */
export function FaqSection({
  faq,
  background = "ivory",
  id = "faq",
}: FaqSectionProps) {
  const isCharcoal = background === "charcoal";
  const headingColor = isCharcoal ? "text-ivory" : "text-obsidian";
  const bodyColor = isCharcoal ? "text-ivory/80" : "text-stone-grey-text";
  const cardBg = isCharcoal
    ? "bg-obsidian/60 border-gold/25"
    : "bg-ivory-surface border-stone/20";
  const linkClass = isCharcoal ? "link-inline-dark font-medium" : "link-inline";

  return (
    <Section
      id={id}
      background={background}
      spacing="default"
      className="border-t border-stone/20"
    >
      <Container>
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="space-y-3 text-center">
            <Eyebrow accent="gold" withLine>
              {faq.eyebrow}
            </Eyebrow>
            <Heading variant="section" as="h2" className={headingColor}>
              {faq.heading}
            </Heading>
            <p className={`type-body text-base sm:text-lg leading-relaxed max-w-2xl mx-auto ${bodyColor}`}>
              {faq.description}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {faq.items.map((item) => (
              <article
                key={item.id}
                className={`faq-card ${cardBg}`}
              >
                <h3 className={`font-sans text-base font-semibold leading-snug ${headingColor}`}>
                  {item.question}
                </h3>
                <p className={`text-sm leading-relaxed ${bodyColor}`}>
                  {item.answer.map((part, idx) =>
                    typeof part === "string" ? (
                      <React.Fragment key={idx}>{part}</React.Fragment>
                    ) : (
                      <Link key={idx} href={part.href} className={linkClass}>
                        {part.href === "/" && part.label === "Home" ? (
                          <>
                            Home<span className="sr-only"> page of The Lumbini Exports</span>
                          </>
                        ) : (
                          part.label
                        )}
                      </Link>
                    )
                  )}
                </p>
              </article>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}
