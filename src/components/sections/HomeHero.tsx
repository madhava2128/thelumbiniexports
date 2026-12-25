import Link from "next/link";
import { Container, Button, StrongText } from "@/components/ui";
import { homeContent } from "@/content/home";
import { HeroVideoPlayer } from "./HeroVideoPlayer";

/**
 * Hero Section for The Lumbini Exports Home Page.
 *
 * - Server-rendered H1, supporting text, CTAs, and poster LCP image.
 * - Mobile (< 768px): Header sits above hero; 4:5 video is first thing visible with
 *   no overlaid text, followed directly by a solid Obsidian Charcoal text panel.
 * - Desktop (>= 768px): Full-bleed background video with solid Obsidian Charcoal
 *   overlay (no gradient text, no glass effect) and >= 4.5:1 contrast.
 */
export function HomeHero() {
  const { hero } = homeContent;

  const posterAlt =
    "Finished granite slabs stacked inside The Lumbini Exports processing unit in Hanamkonda";

  return (
    <section
      className="relative flex flex-col md:justify-between overflow-hidden bg-obsidian text-ivory min-h-[calc(100svh-4.5rem)] md:min-h-[clamp(560px,calc(82svh-6rem),700px)]"
      aria-labelledby="hero-heading"
    >
      {/* Reserved aspect-ratio media container (4:5 on phones, full-bleed on desktop) */}
      <div className="relative w-full aspect-[4/5] shrink-0 overflow-hidden bg-obsidian md:aspect-auto md:absolute md:inset-0 md:z-0">
        <picture className="block h-full w-full">
          <source
            media="(min-width: 768px)"
            srcSet="/media/hero/hero-poster-desktop.webp"
            width={1920}
            height={1080}
          />
          <img
            src="/media/hero/hero-poster-mobile.webp"
            alt={posterAlt}
            width={720}
            height={900}
            loading="eager"
            fetchPriority="high"
            className="h-full w-full object-cover object-center"
          />
        </picture>

        <HeroVideoPlayer />
      </div>

      {/* Hero text & CTAs panel */}
      <Container
        size="wide"
        className="hero-container-pad relative z-10 flex-1 flex flex-col justify-between bg-obsidian px-4 pt-4 pb-6 sm:px-6 md:bg-transparent md:px-8 md:pt-12 md:pb-0 lg:pt-16 pointer-events-none"
      >
        <div className="hero-text-spacing pointer-events-auto w-full max-w-xl lg:max-w-[54%] text-left space-y-3 md:space-y-5 md:bg-obsidian/55 md:p-7 lg:p-9 md:border md:border-gold/25 md:rounded-xs md:mb-10">
          <h1
            id="hero-heading"
            className="hero-headline-clamp animate-hero-headline font-serif text-[1.625rem] leading-[1.12] md:text-[clamp(2.5rem,1.8rem+3vw,4.5rem)] md:leading-[1.08] font-normal text-ivory tracking-tight max-w-[18ch] md:max-w-[16ch]"
          >
            {hero.headline}
          </h1>

          <p className="animate-hero-subtext font-sans text-ivory/95 text-sm md:text-lg leading-snug md:leading-relaxed max-w-md">
            <StrongText text={hero.supportingLine} />
          </p>

          <div className="animate-hero-actions pt-1 md:pt-2 flex flex-wrap items-center gap-3 sm:gap-5">
            <Button
              href={hero.primaryCta.href}
              variant="primary"
              size="lg"
              className="px-5 py-2.5 md:px-7 md:py-3.5 text-xs sm:text-sm font-semibold tracking-wider shadow-sm min-h-[44px]"
            >
              {hero.primaryCta.label}
            </Button>

            <Link
              href={hero.secondaryCta.href}
              className="group inline-flex items-center gap-1.5 text-sm md:text-base font-sans font-medium text-ivory hover:text-gold transition-colors py-2 px-1 min-h-[44px] focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-4 rounded-xs"
            >
              <span>{hero.secondaryCta.label}</span>
              <span
                className="inline-block transition-transform duration-200 group-hover:translate-x-1 text-gold"
                aria-hidden="true"
              >
                &rarr;
              </span>
            </Link>
          </div>
        </div>

        <div className="hero-facts-pad animate-hero-facts pointer-events-auto mt-5 md:mt-0 w-auto md:mr-16 border-t border-gold/25 pt-3.5 pb-1 md:bg-obsidian/55 md:px-5 md:py-4 md:mb-5 md:rounded-xs">
          <div className="flex flex-wrap items-center justify-start gap-x-6 sm:gap-x-10 lg:gap-x-12 gap-y-1.5 text-xs font-sans uppercase tracking-widest text-ivory/90 font-medium">
            <span>{hero.facts[0]}</span>
            <span>{hero.facts[1]}</span>
            <span>{hero.facts[2]}</span>
          </div>
        </div>
      </Container>
    </section>
  );
}
