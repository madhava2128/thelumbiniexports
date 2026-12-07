"use client";

import React from "react";
import { Check } from "@/components/icons";
import { cn } from "@/lib/utils";

export type QuoteStep = 1 | 2 | 3;

export interface QuoteStepMeta {
  step: QuoteStep;
  label: string;
  shortLabel: string;
}

export const QUOTE_STEPS: QuoteStepMeta[] = [
  { step: 1, label: "Your requirement", shortLabel: "Requirement" },
  { step: 2, label: "Your details", shortLabel: "Details" },
  { step: 3, label: "Review and send", shortLabel: "Review" },
];

interface QuoteProgressProps {
  currentStep: QuoteStep;
  onStepSelect: (step: QuoteStep) => void;
}

/**
 * 3-step progress indicator showing active step in gold, completed steps with
 * check marks, and a slim progress bar underneath.
 */
const progressWidthClasses: Record<1 | 2 | 3, string> = {
  1: "w-1/3",
  2: "w-2/3",
  3: "w-full",
};

export function QuoteProgress({ currentStep, onStepSelect }: QuoteProgressProps) {
  return (
    <nav aria-label="Quote form progress" className="mb-7 sm:mb-8">
      <ol className="grid grid-cols-3 gap-1 sm:gap-4 mb-3">
        {QUOTE_STEPS.map((item) => {
          const isCurrent = item.step === currentStep;
          const isCompleted = item.step < currentStep;
          const canNavigate = isCompleted;

          const badge = (
            <span
              className={cn(
                "flex h-5 w-5 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-full text-[11px] sm:text-xs font-sans font-bold transition-colors",
                isCurrent && "bg-gold text-obsidian ring-2 ring-gold/30",
                isCompleted && "bg-obsidian text-gold",
                !isCurrent && !isCompleted && "bg-stone/15 text-stone-grey-text border border-stone/30"
              )}
              aria-hidden="true"
            >
              {isCompleted ? (
                <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5 stroke-[2.5]" />
              ) : (
                item.step
              )}
            </span>
          );

          const labelContent = (
            <span className="min-w-0 flex flex-col">
              <span className="text-[10px] font-sans uppercase tracking-wider text-stone-grey-text leading-none mb-0.5 hidden sm:block">
                Step {item.step}
              </span>
              <span
                className={cn(
                  "text-[11px] sm:text-sm font-sans leading-tight whitespace-nowrap sm:truncate",
                  isCurrent && "font-semibold text-obsidian",
                  isCompleted && "font-medium text-obsidian",
                  !isCurrent && !isCompleted && "font-normal text-stone-grey-text"
                )}
              >
                <span className="sm:hidden">{item.shortLabel}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </span>
            </span>
          );

          return (
            <li key={item.step} className="min-w-0">
              {canNavigate ? (
                <button
                  type="button"
                  onClick={() => onStepSelect(item.step)}
                  className="w-full flex items-center gap-1.5 sm:gap-2 text-left rounded-xs py-1 pr-0.5 sm:pr-1 hover:opacity-85 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold cursor-pointer"
                  aria-label={`Return to Step ${item.step}: ${item.label}`}
                >
                  {badge}
                  {labelContent}
                </button>
              ) : (
                <div
                  aria-current={isCurrent ? "step" : undefined}
                  className="w-full flex items-center gap-1.5 sm:gap-2 py-1 pr-0.5 sm:pr-1"
                >
                  {badge}
                  {labelContent}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {/* Slim progress bar */}
      <div
        className="h-1 w-full rounded-full bg-stone/15 overflow-hidden"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={3}
        aria-valuenow={currentStep}
        aria-label={`Step ${currentStep} of 3`}
      >
        <div
          className={cn(
            "h-full bg-gold transition-all duration-300 ease-out",
            progressWidthClasses[currentStep]
          )}
        />
      </div>
    </nav>
  );
}
