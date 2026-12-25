import { Container, Section, Heading, Eyebrow } from "@/components/ui";
import { homeContent, type HomePillarItem } from "@/content/home";
import { siteConfig } from "@/content/site";

function PillarIcon({ iconName }: { iconName: HomePillarItem["iconName"] }) {
  const symbolId =
    iconName === "scissors"
      ? "pillar-scissors"
      : iconName === "layers"
      ? "pillar-layers"
      : "pillar-package";

  return (
    <svg className="h-6 w-6 text-gold" aria-hidden="true">
      <use href={`/icons/sprite.svg#${symbolId}`} />
    </svg>
  );
}

export function HomePillars() {
  const { pillars } = homeContent;

  return (
    <Section background="ivory" spacing="default" className="border-b border-stone/20">
      <Container>
        {/* Section Header */}
        <div className="max-w-2xl mx-auto text-center space-y-3 mb-12 sm:mb-16">
          <Eyebrow accent="gold" withLine>
            {pillars.eyebrow}
          </Eyebrow>
          <Heading variant="section" as="h2" className="text-obsidian">
            {pillars.heading}
          </Heading>
          <p className="type-body text-stone-grey-text text-base leading-relaxed">
            Natural granite cut and polished at our Elkathurthy plant is supplied {siteConfig.supplyArea}.
          </p>
        </div>

        {/* 3 Value Pillar Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {pillars.items.map((item) => (
            <article
              key={item.id}
              className="relative flex flex-col justify-between p-8 rounded-xs bg-ivory-surface border border-stone/20 shadow-xs hover:border-gold/40 hover:-translate-y-1 transition-all duration-300 group"
            >
              {/* Subtle top gold accent bar on hover */}
              <div
                className="absolute top-0 left-0 right-0 h-[2px] bg-gold opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-t-xs"
                aria-hidden="true"
              />

              <div className="space-y-4">
                {/* Icon badge */}
                <div className="inline-flex items-center justify-center h-12 w-12 rounded-sm bg-obsidian border border-gold/30 shadow-xs">
                  <PillarIcon iconName={item.iconName} />
                </div>

                {/* Title */}
                <Heading variant="product" as="h3" className="text-obsidian">
                  {item.title}
                </Heading>

                {/* Description */}
                <p className="type-body text-stone-grey-text text-base leading-relaxed">
                  {item.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </Section>
  );
}
