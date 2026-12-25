"use client";

import React from "react";
import { type QuoteFormInput, type QuoteFormErrors } from "@/lib/quote-schema";
import { cn } from "@/lib/utils";
import { FieldError } from "./FieldError";

interface QuoteStepDetailsProps {
  formData: QuoteFormInput;
  errors: QuoteFormErrors;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onValueChange: (field: keyof QuoteFormInput, value: string) => void;
}

/**
 * Step 2: Your details — 5 buyer contact fields in 2 columns on desktop and 1 on phones.
 */
export function QuoteStepDetails({
  formData,
  errors,
  headingRef,
  onValueChange,
}: QuoteStepDetailsProps) {
  const inputBaseClass =
    "w-full min-h-[44px] rounded-xs border bg-white px-3.5 py-2.5 text-sm text-obsidian placeholder:text-stone-grey-text/60 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold transition-colors";

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="font-serif text-2xl sm:text-3xl text-obsidian font-medium tracking-tight focus:outline-none"
        >
          Your details
        </h2>
        <p className="type-body text-stone-grey-text text-sm">
          Tell us who to prepare and send the quotation for.
        </p>
      </div>

      <div className="rounded-xs border border-stone/20 bg-white/65 p-4 sm:p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          {/* 1. Full Name */}
          <div>
            <label
              htmlFor="quote-field-name"
              className="block text-xs font-sans font-semibold uppercase tracking-wider text-obsidian mb-1.5"
            >
              Full name <span className="text-red-700">*</span>
            </label>
            <input
              id="quote-field-name"
              name="name"
              type="text"
              autoComplete="name"
              value={formData.name}
              onChange={(e) => onValueChange("name", e.target.value)}
              placeholder="e.g. David Vance"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "quote-error-name" : undefined}
              className={cn(
                inputBaseClass,
                errors.name ? "border-red-600" : "border-stone/30"
              )}
            />
            <FieldError id="quote-error-name" message={errors.name} />
          </div>

          {/* 2. Company / Firm */}
          <div>
            <label
              htmlFor="quote-field-company"
              className="block text-xs font-sans font-semibold uppercase tracking-wider text-obsidian mb-1.5"
            >
              Company / firm <span className="text-red-700">*</span>
            </label>
            <input
              id="quote-field-company"
              name="company"
              type="text"
              autoComplete="organization"
              value={formData.company}
              onChange={(e) => onValueChange("company", e.target.value)}
              placeholder="e.g. Vance Architectural Imports"
              aria-invalid={Boolean(errors.company)}
              aria-describedby={
                errors.company ? "quote-error-company" : undefined
              }
              className={cn(
                inputBaseClass,
                errors.company ? "border-red-600" : "border-stone/30"
              )}
            />
            <FieldError id="quote-error-company" message={errors.company} />
          </div>

          {/* 3. Business Email */}
          <div>
            <label
              htmlFor="quote-field-email"
              className="block text-xs font-sans font-semibold uppercase tracking-wider text-obsidian mb-1.5"
            >
              Email <span className="text-red-700">*</span>
            </label>
            <input
              id="quote-field-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={formData.email}
              onChange={(e) => onValueChange("email", e.target.value)}
              placeholder="e.g. d.vance@architectural.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "quote-error-email" : undefined}
              className={cn(
                inputBaseClass,
                errors.email ? "border-red-600" : "border-stone/30"
              )}
            />
            <FieldError id="quote-error-email" message={errors.email} />
          </div>

          {/* 4. Phone / WhatsApp (Optional) */}
          <div>
            <label
              htmlFor="quote-field-phone"
              className="block text-xs font-sans font-semibold uppercase tracking-wider text-obsidian mb-1.5"
            >
              Phone{" "}
              <span className="text-stone-grey-text font-normal normal-case">
                (Optional)
              </span>
            </label>
            <input
              id="quote-field-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={formData.phone}
              onChange={(e) => onValueChange("phone", e.target.value)}
              placeholder="e.g. +1 555 123 4567"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "quote-error-phone" : undefined}
              className={cn(
                inputBaseClass,
                errors.phone ? "border-red-600" : "border-stone/30"
              )}
            />
            <FieldError id="quote-error-phone" message={errors.phone} />
          </div>

          {/* 5. Country */}
          <div className="sm:col-span-2">
            <label
              htmlFor="quote-field-country"
              className="block text-xs font-sans font-semibold uppercase tracking-wider text-obsidian mb-1.5"
            >
              Country <span className="text-red-700">*</span>
            </label>
            <input
              id="quote-field-country"
              name="country"
              type="text"
              autoComplete="country-name"
              value={formData.country}
              onChange={(e) => onValueChange("country", e.target.value)}
              placeholder="e.g. Netherlands, United Kingdom, USA, or United Arab Emirates"
              aria-invalid={Boolean(errors.country)}
              aria-describedby={
                errors.country ? "quote-error-country" : undefined
              }
              className={cn(
                inputBaseClass,
                errors.country ? "border-red-600" : "border-stone/30"
              )}
            />
            <FieldError id="quote-error-country" message={errors.country} />
          </div>
        </div>
      </div>
    </div>
  );
}
