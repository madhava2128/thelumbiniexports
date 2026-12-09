import React from "react";
import { StrongText } from "@/components/ui";

export interface AnswerBlockProps {
  answer: string;
}

/**
 * Quiet summary panel rendered in `--blog-answer-bg` (ivory-darker tint)
 * with an Antique Gold left border. Renders a single visible paragraph before the first H2.
 */
export function AnswerBlock({ answer }: AnswerBlockProps) {
  return (
    <aside aria-label="Direct Answer" className="blog-answer-block">
      <p className="font-sans text-base sm:text-lg text-obsidian leading-relaxed">
        <StrongText text={answer} />
      </p>
    </aside>
  );
}
