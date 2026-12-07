"use client";

import React from "react";
import Link from "next/link";
import { AlertCircle, Pencil } from "@/components/icons";
import { siteConfig } from "@/content/site";
import { type QuoteFormInput, type QuoteFormErrors } from "@/lib/quote-schema";
import { cn } from "@/lib/utils";
import { FieldError } from "./FieldError";
import { getQuoteSummaryView } from "./quote-summary";
import { type QuoteStep } from "./QuoteProgress";

interface QuoteStepReviewProps {
  formData: QuoteFormInput;
  errors: QuoteFormErrors;
  submitError: string | null;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  errorAlertRef: React.RefObject<HTMLDivElement | null>;
  onEditStep: (step: QuoteStep) => void;
  onMessageChange: (value: string) => void;
  onConsentChange: (checked: boolean) => void;
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-4 py-1.5 border-b border-stone/10 last:border-b-0">
      <dt className="text-xs font-sans text-stone-grey-text shrink-0">{label}</dt>
      <dd className="text-xs sm:text-sm font-sans font-medium text-obsidian sm:text-right break-words">
        {value}
      </dd>
    </div>
  );
}

/**
 * Step 3: Review and send — summary by step, Edit links, optional message, privacy consent.
 */
export function QuoteStepReview({
  formData,
  errors,
  submitError,
  headingRef,
  errorAlertRef,
  onEditStep,
  onMessageChange,
  onConsentChange,
}: QuoteStepReviewProps) {
  const summary = getQuoteSummaryView(formData);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="font-serif text-2xl sm:text-3xl text-obsidian font-medium tracking-tight focus:outline-none"
        >
          Review and send
        </h2>
        <p className="type-body text-stone-grey-text text-sm">
          Check your requirement and contact details before sending your request.
        </p>
      </div>

      {/* Server or Network Error Banner */}
      {submitError && (
        <div
          ref={errorAlertRef}
          tabIndex={-1}
          role="alert"
          className="p-4 rounded-xs border border-red-300 bg-red-50 text-red-900 text-sm space-y-2 focus:outline-none"
        >
          <div className="flex items-center gap-2 font-semibold">
            <AlertCircle className="h-4 w-4 text-red-700 shrink-0" aria-hidden="true" />
            <span>Could not send request</span>
          </div>
          <p className="leading-relaxed">{submitError}</p>
          <p className="text-xs text-red-800">
            You can also email your requirement directly to{" "}
            <a
              href={`mailto:${siteConfig.email}`}
              className="font-semibold underline hover:text-red-950"
            >
              {siteConfig.email}
            </a>
            .
          </p>
        </div>
      )}

      {/* Group 1: Your requirement */}
      <div className="rounded-xs border border-stone/20 bg-white/70 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between border-b border-stone/15 pb-2.5">
          <h3 className="text-xs font-sans font-bold uppercase tracking-wider text-obsidian">
            Your requirement
          </h3>
          <button
            type="button"
            onClick={() => onEditStep(1)}
            className="inline-flex items-center gap-1.5 text-xs font-sans font-semibold text-obsidian underline decoration-gold/70 hover:text-gold-hover transition-colors cursor-pointer py-1 px-1.5 rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            aria-label="Edit your requirement"
          >
            <Pencil className="h-3 w-3" aria-hidden="true" />
            <span>Edit</span>
          </button>
        </div>

        <dl className="divide-y divide-stone/10">
          <SummaryRow
            label="Granite"
            value={`${summary.stoneName} (${summary.stoneCategory})`}
          />
          <SummaryRow label="Surface finish" value={summary.finishLabel} />
          <SummaryRow label="Quantity" value={summary.quantityDisplay} />
          <SummaryRow label="Thickness" value={summary.thicknessLabel} />
          <SummaryRow label="Size / format" value={summary.sizeLabel} />
          {summary.customSize && (
            <SummaryRow label="Custom dimensions" value={summary.customSize} />
          )}
          <SummaryRow label="Delivery terms" value={summary.deliveryLabel} />
          {summary.destination && (
            <SummaryRow label="Destination" value={summary.destination} />
          )}
        </dl>
      </div>

      {/* Group 2: Your details */}
      <div className="rounded-xs border border-stone/20 bg-white/70 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between border-b border-stone/15 pb-2.5">
          <h3 className="text-xs font-sans font-bold uppercase tracking-wider text-obsidian">
            Your details
          </h3>
          <button
            type="button"
            onClick={() => onEditStep(2)}
            className="inline-flex items-center gap-1.5 text-xs font-sans font-semibold text-obsidian underline decoration-gold/70 hover:text-gold-hover transition-colors cursor-pointer py-1 px-1.5 rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            aria-label="Edit your details"
          >
            <Pencil className="h-3 w-3" aria-hidden="true" />
            <span>Edit</span>
          </button>
        </div>

        <dl className="divide-y divide-stone/10">
          <SummaryRow label="Name" value={formData.name} />
          <SummaryRow label="Company" value={formData.company} />
          <SummaryRow label="Email" value={formData.email} />
          {formData.phone?.trim() && (
            <SummaryRow label="Phone" value={formData.phone} />
          )}
          <SummaryRow label="Country" value={formData.country} />
        </dl>
      </div>

      {/* Optional Message Field */}
      <div>
        <label
          htmlFor="quote-field-message"
          className="block text-xs font-sans font-semibold uppercase tracking-wider text-obsidian mb-1.5"
        >
          Anything else we should know?{" "}
          <span className="text-stone-grey-text font-normal normal-case">
            (Optional)
          </span>
        </label>
        <textarea
          id="quote-field-message"
          name="message"
          rows={3}
          value={formData.message}
          onChange={(e) => onMessageChange(e.target.value)}
          placeholder="Include cutting schedule notes, edge profiles, or target delivery dates."
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "quote-error-message" : undefined}
          className={cn(
            "w-full rounded-xs border bg-white px-3.5 py-2.5 text-sm text-obsidian placeholder:text-stone-grey-text/60 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold leading-relaxed",
            errors.message ? "border-red-600" : "border-stone/30"
          )}
        />
        <FieldError id="quote-error-message" message={errors.message} />
      </div>

      {/* Privacy Consent Checkbox */}
      <div>
        <label
          htmlFor="quote-field-consent"
          className={cn(
            "flex items-start gap-3 rounded-xs border p-3.5 cursor-pointer transition-colors select-none min-h-[48px]",
            errors.consent
              ? "border-red-500 bg-red-50/40"
              : "border-stone/25 bg-white/75 hover:border-stone/45"
          )}
        >
          <input
            id="quote-field-consent"
            name="consent"
            type="checkbox"
            checked={Boolean(formData.consent)}
            onChange={(e) => onConsentChange(e.target.checked)}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? "quote-error-consent" : undefined}
            className="mt-0.5 h-5 w-5 shrink-0 rounded-xs border-stone/40 text-obsidian accent-gold focus:ring-gold cursor-pointer"
          />
          <span className="text-xs sm:text-sm text-stone-grey-text leading-relaxed">
            I agree to the{" "}
            <Link
              href="/privacy"
              target="_blank"
              className="text-obsidian underline decoration-gold/70 hover:text-gold-hover transition-colors font-medium"
            >
              Privacy Policy
            </Link>{" "}
            and consent to The Lumbini Exports contacting me regarding this quote request.{" "}
            <span className="text-red-700 font-semibold">*</span>
          </span>
        </label>
        <FieldError id="quote-error-consent" message={errors.consent} />
      </div>
    </div>
  );
}
