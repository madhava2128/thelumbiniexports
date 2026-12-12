import Image from "next/image";
import Link from "next/link";
import { Container, Section, Heading, Eyebrow } from "@/components/ui";
import { getPublishableCertificates } from "@/lib/certificates";

/**
 * Slim "Registrations" strip for the Home page.
 * Renders up to 3 certificate thumbnails linking to `/certifications`.
 * Returns `null` when fewer than 1 publishable certificate exists.
 */
export function HomeRegistrationsStrip() {
  const certificates = getPublishableCertificates().slice(0, 3);

  if (certificates.length === 0) {
    return null;
  }

  return (
    <Section background="ivory" spacing="default" className="border-b border-stone/20">
      <Container>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <Eyebrow accent="gold" withLine>
              Statutory Records
            </Eyebrow>
            <Heading variant="section" as="h2" className="text-obsidian mt-1 text-2xl sm:text-3xl">
              Registrations
            </Heading>
          </div>
          <Link
            href="/certifications"
            className="text-xs font-sans font-semibold uppercase tracking-wider text-obsidian hover:text-gold-hover transition-colors underline decoration-gold/60 underline-offset-4"
          >
            View all registrations
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {certificates.map((cert) => (
            <Link
              key={cert.id}
              href="/certifications"
              className="group flex items-center gap-4 p-4 rounded-xs bg-ivory-surface border border-stone/20 shadow-xs hover:border-gold/50 transition-colors focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-2"
            >
              <div className="w-16 shrink-0 overflow-hidden rounded-xs border border-stone/20 bg-white">
                <Image
                  src={cert.thumbnail}
                  alt={cert.imageAlt}
                  width={cert.thumbnailWidth}
                  height={cert.thumbnailHeight}
                  sizes="64px"
                  className="w-full h-auto object-contain"
                />
              </div>
              <div className="min-w-0 space-y-1">
                <p className="font-sans font-semibold text-sm text-obsidian group-hover:text-gold-hover transition-colors line-clamp-2">
                  {cert.title}
                </p>
                <p className="text-xs font-sans text-stone-grey-text line-clamp-1">
                  {cert.issuedBy}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </Section>
  );
}
