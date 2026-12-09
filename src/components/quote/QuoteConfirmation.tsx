"use client";

import React from "react";
import { Check } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { type QuoteFormInput } from "@/lib/quote-schema";
import { getQuoteSummaryView } from "./quote-summary";

interface QuoteConfirmationProps {
  formData: QuoteFormInput;
}

/**
 * Calm confirmation panel rendered in place of the form after successful submission.
 */
export function QuoteConfirmation({ formData }: QuoteConfirmationProps) {
  const firstName =
    formData.name.trim().split(/\s+/)[0] || formData.name.trim() || "there";
  const summary = getQuoteSummaryView(formData);

  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-xs border border-stone/25 border-t-[3px] border-t-gold bg-ivory-surface p-6 sm:p-10 shadow-sm space-y-6"
    >
      <div className="flex items-start gap-4">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-obsidian text-gold shadow-xs"
          aria-hidden="true"
        >
          <Check className="h-5 w-5 stroke-[2.5]" />
        </span>
        <div className="space-y-1.5">
          <span className="type-label text-xs text-sage font-semibold uppercase tracking-wider block">
            Request Received
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl text-obsidian font-medium leading-snug">
            Thank you, {firstName}. We have received your request and will reply to{" "}
            <span className="inline-block max-w-full [overflow-wrap:anywhere]">{formData.email}</span>.
          </h2>
        </div>
      </div>

      {/* Compact Summary of Request */}
      <div className="rounded-xs border border-stone/20 bg-white/75 p-4 sm:p-5 space-y-2.5">
        <h3 className="text-xs font-sans font-bold uppercase tracking-wider text-obsidian border-b border-stone/15 pb-2">
          Request Summary
        </h3>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs sm:text-sm">
          <div>
            <dt className="text-stone-grey-text text-xs">Granite &amp; finish</dt>
            <dd className="font-medium text-obsidian">
              {summary.stoneName} &mdash; {summary.finishLabel}
            </dd>
          </div>
          <div>
            <dt className="text-stone-grey-text text-xs">Quantity</dt>
            <dd className="font-medium text-obsidian">{summary.quantityDisplay}</dd>
          </div>
          <div>
            <dt className="text-stone-grey-text text-xs">Thickness &amp; format</dt>
            <dd className="font-medium text-obsidian">
              {summary.thicknessLabel}, {summary.sizeLabel}
              {summary.customSize ? ` (${summary.customSize})` : ""}
            </dd>
          </div>
          <div>
            <dt className="text-stone-grey-text text-xs">Delivery</dt>
            <dd className="font-medium text-obsidian">
              {summary.deliveryLabel}
              {summary.destination ? ` to ${summary.destination}` : ""}
            </dd>
          </div>
          <div>
            <dt className="text-stone-grey-text text-xs">Company</dt>
            <dd className="font-medium text-obsidian">{formData.company}</dd>
          </div>
          <div>
            <dt className="text-stone-grey-text text-xs">Country</dt>
            <dd className="font-medium text-obsidian">{formData.country}</dd>
          </div>
        </dl>
      </div>

      <div className="pt-2 flex flex-col sm:flex-row gap-3 sm:gap-4">
        <Button href="/collection" variant="primary" size="md" className="min-h-[48px]">
          Back to Granite Collection
        </Button>
        <Button href="/" variant="secondary" size="md" className="min-h-[48px]">
          Back to Home
        </Button>
      </div>
    </div>
  );
}
