import Link from "next/link";
import { Container, Section, Heading, Eyebrow, Button, SiteImage, StrongText } from "@/components/ui";
import { homeContent } from "@/content/home";
import { imageSlots } from "@/content/images";
import { WARANGAL_PROXIMITY_LABEL } from "@/content/landing-pages";

export function HomeAboutTeaser() {
  const { aboutTeaser } = homeContent;

  return (
    <Section background="charcoal" spacing="spacious" className="border-y border-gold/25">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          {/* Left Column: Story Copy */}
          <div className="lg:col-span-7 space-y-6">
            <Eyebrow accent="gold" withLine>
              {aboutTeaser.eyebrow}
            </Eyebrow>

            <Heading variant="section" as="h2" className="text-ivory font-normal">
              {aboutTeaser.title}
            </Heading>

            <div className="space-y-4 type-body text-ivory/80 text-base sm:text-lg leading-relaxed">
              {aboutTeaser.description.map((paragraph, index) => (
                <p key={index}>
                  <StrongText text={paragraph} />
                </p>
              ))}
              <p className="text-sm sm:text-base text-ivory/80">
                The Lumbini Exports operates as a{" "}
                <Link href="/granite-exporter-telangana" className="link-inline-dark">
                  granite exporter in Telangana
                </Link>{" "}
                from Elkathurthy, Hanamkonda district, alongside our{" "}
                <Link href="/granite-manufacturers-warangal" className="link-inline-dark">
                  Granite Manufacturers {WARANGAL_PROXIMITY_LABEL}
                </Link>{" "}
                overview.
              </p>
            </div>

            <div className="pt-2">
              <Button href={aboutTeaser.ctaHref} variant="goldOutline">
                {aboutTeaser.ctaLabel}
              </Button>
            </div>
          </div>

          {/* Right Column: Physical Facility Image Slot */}
          <div className="lg:col-span-5">
            <figure className="relative p-2 border border-gold/30 rounded-xs bg-obsidian shadow-xl sm:after:content-[''] sm:after:block sm:after:absolute sm:after:-bottom-3 sm:after:-right-3 sm:after:h-16 sm:after:w-16 sm:after:border-r-2 sm:after:border-b-2 sm:after:border-gold/50 sm:after:pointer-events-none">
              <SiteImage
                imageKey={aboutTeaser.imageKey}
                alt={imageSlots[aboutTeaser.imageKey].alt}
                sizes="(max-width: 1024px) 100vw, 520px"
                className="w-full aspect-[4/3] rounded-xs object-cover"
              />
              <figcaption className="sr-only">
                The Lumbini Exports granite cutting unit exterior in Elkathurthy, Hanamkonda, Telangana
              </figcaption>
            </figure>
          </div>
        </div>
      </Container>
    </Section>
  );
}
