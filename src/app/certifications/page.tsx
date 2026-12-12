import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Container,
  Section,
  Heading,
  Eyebrow,
  Breadcrumbs,
  Button,
} from "@/components/ui";
import { buildMetadata } from "@/lib/metadata";
import {
  evaluateCertificates,
  formatCertificateDate,
} from "@/lib/certificates";
import { getCertificatePdfSizeLabel } from "@/lib/certificates-server";

export async function generateMetadata(): Promise<Metadata> {
  const { publishable } = evaluateCertificates();
  if (publishable.length === 0) {
    return buildMetadata("certifications", { index: false, follow: true });
  }
  return buildMetadata("certifications");
}

export default function CertificationsPage() {
  const { publishable } = evaluateCertificates();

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
            <Breadcrumbs path="/certifications" variant="onDark" className="mb-2" />

            <Eyebrow accent="gold" withLine>
              Official Records
            </Eyebrow>
            <Heading variant="display" as="h1" className="text-ivory">
              Certifications and Registrations
            </Heading>
            <p className="type-body text-ivory/80 text-lg sm:text-xl font-normal leading-relaxed">
              Statutory registrations and operational licences held by The Lumbini Exports for its granite processing unit in Hanamkonda, Telangana.
            </p>
          </div>
        </Container>
      </Section>

      {/* 2. Certificates List or Factual Empty State (Ivory) */}
      <Section background="ivory" spacing="spacious">
        <Container>
          {publishable.length === 0 ? (
            <div className="rounded-xs border border-stone/25 bg-ivory-surface p-8 sm:p-10 max-w-3xl shadow-xs space-y-5">
              <Heading variant="section" as="h2" className="text-obsidian text-2xl sm:text-3xl">
                Company Registration Records
              </Heading>
              <p className="type-body text-stone-grey-text leading-relaxed">
                No company registration or licence scans are currently published on this page. Statutory details can be requested directly from our office for trade or compliance review.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Button href="/company" variant="secondary" size="md">
                  Read About Our Company
                </Button>
                <Button href="/get-quote" variant="primary" size="md">
                  Request a Quote
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-8 max-w-5xl">
              {publishable.map((cert) => {
                const pdfSizeLabel = getCertificatePdfSizeLabel(cert.pdf);
                return (
                <article
                  key={cert.id}
                  className="rounded-xs border border-stone/25 bg-ivory-surface shadow-xs overflow-hidden"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 sm:p-8 items-start">
                    {/* Left: Thumbnail linking to full scan (zero JS required) */}
                    <div className="md:col-span-4">
                      <a
                        href={cert.image}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block overflow-hidden rounded-xs border border-stone/25 bg-white focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-2"
                      >
                        <Image
                          src={cert.thumbnail}
                          alt={cert.imageAlt}
                          width={cert.thumbnailWidth}
                          height={cert.thumbnailHeight}
                          sizes="(max-width: 768px) 100vw, 320px"
                          className="w-full h-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                        <span className="block border-t border-stone/15 bg-ivory px-3 py-2 text-xs font-sans font-medium text-obsidian underline decoration-gold/60 underline-offset-4 group-hover:text-gold-hover">
                          View {cert.title}
                        </span>
                      </a>
                    </div>

                    {/* Right: Visible structured text details */}
                    <div className="md:col-span-8 space-y-4">
                      <div className="space-y-1.5 border-b border-stone/15 pb-3">
                        <Heading
                          variant="product"
                          as="h2"
                          className="text-obsidian font-serif text-2xl sm:text-3xl font-semibold"
                        >
                          {cert.title}
                        </Heading>
                        <p className="text-sm font-sans text-stone-grey-text">
                          Issued by <span className="font-medium text-obsidian">{cert.issuedBy}</span>
                        </p>
                      </div>

                      <p className="type-body text-obsidian text-base leading-relaxed">
                        {cert.summary}
                      </p>

                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 pt-1 text-sm">
                        <div>
                          <dt className="text-xs font-sans uppercase tracking-wider text-stone-grey-text">
                            Holder Name
                          </dt>
                          <dd className="font-medium text-obsidian mt-0.5">
                            {cert.holderName}
                          </dd>
                        </div>

                        {cert.documentNumber && (
                          <div>
                            <dt className="text-xs font-sans uppercase tracking-wider text-stone-grey-text">
                              Document Number
                            </dt>
                            <dd className="font-mono font-medium text-obsidian mt-0.5">
                              {cert.documentNumber}
                            </dd>
                          </div>
                        )}

                        {cert.issuedOn && (
                          <div>
                            <dt className="text-xs font-sans uppercase tracking-wider text-stone-grey-text">
                              Issued On
                            </dt>
                            <dd className="font-medium text-obsidian mt-0.5">
                              {formatCertificateDate(cert.issuedOn)}
                            </dd>
                          </div>
                        )}

                        {cert.validUntil && (
                          <div>
                            <dt className="text-xs font-sans uppercase tracking-wider text-stone-grey-text">
                              Validity
                            </dt>
                            <dd className="font-medium text-obsidian mt-0.5">
                              {cert.isExpired
                                ? `Valid until ${formatCertificateDate(cert.validUntil)} (expired)`
                                : `Valid until ${formatCertificateDate(cert.validUntil)}`}
                            </dd>
                          </div>
                        )}
                      </dl>

                      <div className="pt-3 border-t border-stone/15 flex flex-wrap items-center gap-4">
                        <a
                          href={cert.image}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link-inline text-sm"
                        >
                          View full image scan
                        </a>

                        {cert.pdf && (
                          <a
                            href={cert.pdf}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="link-inline text-sm"
                          >
                            Download PDF copy
                            {pdfSizeLabel ? ` (PDF, ${pdfSizeLabel})` : " (PDF)"}
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
                );
              })}

              <div className="pt-2 text-sm text-stone-grey-text">
                <Link href="/company" className="link-inline">
                  Return to company profile
                </Link>
              </div>
            </div>
          )}
        </Container>
      </Section>
    </div>
  );
}
