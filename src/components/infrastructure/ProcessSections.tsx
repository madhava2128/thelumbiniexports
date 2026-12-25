import React from "react";
import Link from "next/link";
import { Container, Section, Heading, Eyebrow, SiteImage } from "@/components/ui";
import {
  type ProcessStep,
  type ProcessReportFile,
} from "@/content/process";

function ProcessStepMediaGrid({ step }: { step: ProcessStep }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {step.media.map((item) => (
          <figure
            key={item.src}
            className="rounded-xs border border-stone/20 bg-ivory-surface overflow-hidden shadow-xs"
          >
            <SiteImage
              src={item.src}
              alt={item.alt}
              width={item.width}
              height={item.height}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="w-full h-auto object-cover"
            />
            <figcaption className="p-4 text-xs sm:text-sm text-stone-grey-text leading-relaxed">
              {item.caption}
            </figcaption>
          </figure>
        ))}
      </div>

      {step.video && (
        <div className="rounded-xs border border-stone/20 bg-ivory-surface p-4 sm:p-5 space-y-3 max-w-3xl">
          <video
            controls
            preload="none"
            poster={step.video.poster}
            playsInline
            width={step.video.width}
            height={step.video.height}
            className="w-full h-auto rounded-xs bg-obsidian"
          >
            <source src={step.video.src} type="video/mp4" />
            {step.video.captionsVtt && (
              <track
                kind="captions"
                src={step.video.captionsVtt}
                srcLang="en"
                label="English captions"
              />
            )}
          </video>
          <p className="text-sm text-stone-grey-text leading-relaxed">
            {step.video.description}
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * Renders owner-supplied process steps on `/infrastructure`.
 * Returns `null` when zero complete steps (summary + >= 1 image) exist.
 */
export function HowGraniteIsMadeSection({ steps }: { steps: ProcessStep[] }) {
  if (steps.length === 0) {
    return null;
  }

  return (
    <Section
      background="ivory"
      spacing="spacious"
      className="border-b border-stone/20"
    >
      <Container>
        <div className="space-y-12">
          <div className="max-w-3xl space-y-3">
            <Eyebrow accent="gold" withLine>
              Unit Process Notes
            </Eyebrow>
            <Heading variant="section" as="h2" className="text-obsidian">
              How granite is made at our unit
            </Heading>
          </div>

          <div className="space-y-12">
            {steps.map((step) => (
              <article key={step.id} className="space-y-5">
                <div className="max-w-3xl space-y-2.5">
                  <h3 className="font-serif text-2xl text-obsidian font-normal">
                    {step.title}
                  </h3>
                  <p className="type-body text-stone-grey-text text-base leading-relaxed">
                    {step.summary}
                    {step.stoneLink && (
                      <>
                        {" "}
                        <Link href={step.stoneLink.href} className="link-inline">
                          {step.stoneLink.label}
                        </Link>
                        .
                      </>
                    )}
                  </p>
                </div>

                <ProcessStepMediaGrid step={step} />
              </article>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}

/**
 * Renders owner-supplied quality-inspection details and downloadable reports
 * on `/infrastructure/quality-inspection`. Returns `null` when nothing is supplied.
 */
export function QualityInspectionProcessSection({
  step,
  reports,
}: {
  step?: ProcessStep;
  reports: ProcessReportFile[];
}) {
  if (!step && reports.length === 0) {
    return null;
  }

  return (
    <Section
      background="ivory"
      spacing="spacious"
      className="border-b border-stone/20"
    >
      <Container>
        <div className="max-w-5xl mx-auto space-y-8">
          {step && (
            <div className="space-y-6">
              <div className="max-w-3xl space-y-3">
                <Heading variant="section" as="h2" className="text-obsidian">
                  {step.title}
                </Heading>
                <p className="type-body text-stone-grey-text text-base sm:text-lg leading-relaxed">
                  {step.summary}
                </p>
                {step.inspectionPoints && step.inspectionPoints.length > 0 && (
                  <ul className="space-y-1.5 list-disc list-inside text-sm text-stone-grey-text leading-relaxed">
                    {step.inspectionPoints.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                )}
              </div>
              <ProcessStepMediaGrid step={step} />
            </div>
          )}

          {reports.length > 0 && (
            <div className="rounded-xs border border-stone/25 bg-ivory-surface p-6 space-y-3">
              <h2 className="font-sans text-base font-semibold text-obsidian">
                Test Reports
              </h2>
              <ul className="space-y-2 text-sm text-stone-grey-text">
                {reports.map((report) => (
                  <li key={report.href} className="flex flex-wrap items-center gap-3">
                    <a
                      href={report.href}
                      download
                      className="link-inline font-medium"
                    >
                      Download test report
                    </a>
                    <span className="text-xs font-mono text-stone-grey-text">
                      ({report.filename} &bull; {report.sizeLabel})
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Container>
    </Section>
  );
}
