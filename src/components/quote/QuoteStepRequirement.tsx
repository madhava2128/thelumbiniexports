"use client";

import React from "react";
import { Check, Info, Lock } from "lucide-react";
import { SiteImage } from "@/components/ui";
import { stones, type StoneItem } from "@/content/stones";
import {
  finishOptions,
  quantityUnits,
  thicknessOptions,
  sizeChoices,
  deliveryChoices,
} from "@/content/quote-options";
import { type QuoteFormInput, type QuoteFormErrors } from "@/lib/quote-schema";
import { cn } from "@/lib/utils";
import { FieldError } from "./FieldError";

interface QuoteStepRequirementProps {
  formData: QuoteFormInput;
  errors: QuoteFormErrors;
  preFilledFromStoneName: string | null;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onStoneChange: (stone: StoneItem) => void;
  onValueChange: (field: keyof QuoteFormInput, value: string) => void;
}

/**
 * Step 1: Your requirement — divided into Stone and Delivery blocks.
 */
export function QuoteStepRequirement({
  formData,
  errors,
  preFilledFromStoneName,
  headingRef,
  onStoneChange,
  onValueChange,
}: QuoteStepRequirementProps) {
  const selectedStone =
    stones.find((s) => s.slug === formData.stone) || stones[0];
  const isFixedFinish = selectedStone?.category === "Finish";
  const fixedFinishLabel =
    selectedStone?.slug === "lapotra" ? "Lapotra" : "Flamed";
  const selectedDelivery = deliveryChoices.find(
    (d) => d.id === formData.delivery
  );

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="font-serif text-2xl sm:text-3xl text-obsidian font-medium tracking-tight focus:outline-none"
        >
          Your requirement
        </h2>
        <p className="type-body text-stone-grey-text text-sm">
          Choose your stone, quantity, dimensions, and preferred shipment terms.
        </p>
      </div>

      {/* Pre-fill indicator banner when arriving from a stone detail page */}
      {preFilledFromStoneName && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xs border border-gold/40 bg-gold/10 px-3.5 py-2.5 text-xs sm:text-sm text-obsidian"
        >
          <Info
            className="h-4 w-4 text-obsidian shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <span>
            Pre-filled from <strong>{preFilledFromStoneName}</strong>. Check the details and continue.
          </span>
        </div>
      )}

      {/* BLOCK 1: STONE */}
      <section
        aria-labelledby="quote-block-stone"
        className="rounded-xs border border-stone/20 bg-white/65 p-4 sm:p-5 space-y-5"
      >
        <div className="flex items-center justify-between border-b border-stone/15 pb-2.5">
          <h3
            id="quote-block-stone"
            className="text-xs font-sans font-bold uppercase tracking-wider text-obsidian"
          >
            Stone
          </h3>
          <span className="text-[11px] font-sans text-stone-grey-text">
            {stones.length} varieties available
          </span>
        </div>

        {/* 1. Stone Selection Cards (Accessible Radio Group) */}
        <fieldset
          aria-describedby={errors.stone ? "quote-error-stone" : undefined}
          className="space-y-2.5"
        >
          <legend className="block text-xs font-sans font-semibold uppercase tracking-wider text-obsidian">
            Granite selection <span className="text-red-700">*</span>
          </legend>

          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-3 pt-1">
            {stones.map((stone) => {
              const isSelected = formData.stone === stone.slug;
              return (
                <label
                  key={stone.slug}
                  htmlFor={`quote-field-stone-${stone.slug}`}
                  className={cn(
                    "group relative flex flex-col rounded-xs border p-1.5 cursor-pointer transition-all duration-150 select-none",
                    "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold",
                    isSelected
                      ? "border-gold bg-white ring-1 ring-gold shadow-xs"
                      : "border-stone/25 bg-white/80 hover:border-stone/50 hover:bg-white"
                  )}
                >
                  <input
                    id={`quote-field-stone-${stone.slug}`}
                    type="radio"
                    name="stone"
                    value={stone.slug}
                    checked={isSelected}
                    onChange={() => onStoneChange(stone)}
                    className="sr-only"
                  />

                  <div className="relative w-full aspect-[3/2] rounded-[2px] overflow-hidden bg-obsidian/10">
                    <SiteImage
                      imageKey={stone.imageKeys.main}
                      sizes="(max-width: 640px) 44vw, 150px"
                      className="w-full h-full object-cover"
                    />
                    {isSelected && (
                      <span
                        className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-gold text-obsidian shadow-sm"
                        aria-hidden="true"
                      >
                        <Check className="h-3 w-3 stroke-[2.5]" />
                      </span>
                    )}
                  </div>

                  <div className="px-1 pt-2 pb-1 flex flex-col">
                    <span className="text-[10px] font-sans font-semibold uppercase tracking-wider text-stone-grey-text">
                      {stone.category}
                    </span>
                    <span className="text-xs sm:text-sm font-sans font-semibold text-obsidian leading-snug mt-0.5">
                      {stone.name}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>
          <FieldError id="quote-error-stone" message={errors.stone} />
        </fieldset>

        {/* 2. Surface Finish: Segmented Control for Colour stones, Read-only for Finish stones */}
        {isFixedFinish ? (
          <div className="space-y-1.5">
            <span className="block text-xs font-sans font-semibold uppercase tracking-wider text-obsidian">
              Surface finish
            </span>
            <div className="flex items-center justify-between gap-3 rounded-xs border border-stone/25 bg-obsidian/[0.04] px-3.5 py-2.5 text-sm text-obsidian">
              <div className="flex items-center gap-2 font-medium">
                <Lock
                  className="h-3.5 w-3.5 text-stone-grey-text shrink-0"
                  aria-hidden="true"
                />
                <span>{fixedFinishLabel}</span>
              </div>
              <span className="text-xs text-stone-grey-text">
                Fixed finish for {selectedStone?.name}
              </span>
            </div>
          </div>
        ) : (
          <fieldset className="space-y-2">
            <legend className="block text-xs font-sans font-semibold uppercase tracking-wider text-obsidian">
              Surface finish
            </legend>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 rounded-xs bg-obsidian/5 border border-stone/20">
              {finishOptions.map((opt) => {
                const isSelected =
                  (formData.finish || finishOptions[0].label).toLowerCase() ===
                  opt.label.toLowerCase();
                return (
                  <label
                    key={opt.id}
                    htmlFor={`quote-field-finish-${opt.id}`}
                    className={cn(
                      "flex min-h-[40px] items-center justify-center rounded-[2px] px-2.5 py-1.5 text-xs sm:text-sm font-sans cursor-pointer transition-all text-center select-none",
                      "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold",
                      isSelected
                        ? "bg-obsidian text-ivory font-semibold shadow-xs"
                        : "text-stone-grey-text font-medium hover:text-obsidian hover:bg-white/70"
                    )}
                  >
                    <input
                      id={`quote-field-finish-${opt.id}`}
                      type="radio"
                      name="finish"
                      value={opt.label}
                      checked={isSelected}
                      onChange={() => onValueChange("finish", opt.label)}
                      className="sr-only"
                    />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}

        {/* 3. Quantity (Combined number input + unit select on a single line) */}
        <div>
          <label
            htmlFor="quote-field-quantity"
            className="block text-xs font-sans font-semibold uppercase tracking-wider text-obsidian mb-1.5"
          >
            Quantity <span className="text-red-700">*</span>
          </label>
          <div
            className={cn(
              "flex items-stretch rounded-xs border bg-white focus-within:border-gold focus-within:ring-1 focus-within:ring-gold transition-colors",
              errors.quantity ? "border-red-600" : "border-stone/30"
            )}
          >
            <input
              id="quote-field-quantity"
              name="quantity"
              type="number"
              inputMode="decimal"
              min="1"
              step="any"
              value={formData.quantity}
              onChange={(e) => onValueChange("quantity", e.target.value)}
              placeholder="e.g. 500"
              aria-invalid={Boolean(errors.quantity)}
              aria-describedby={
                errors.quantity ? "quote-error-quantity" : undefined
              }
              className="w-full min-w-0 flex-1 bg-transparent px-3.5 py-2.5 text-sm text-obsidian placeholder:text-stone-grey-text/60 focus:outline-none"
            />
            <div className="w-px bg-stone/25 my-2 shrink-0" aria-hidden="true" />
            <label htmlFor="quote-field-unit" className="sr-only">
              Quantity unit
            </label>
            <select
              id="quote-field-unit"
              name="unit"
              value={formData.unit}
              onChange={(e) => onValueChange("unit", e.target.value)}
              className="shrink-0 max-w-[54%] sm:max-w-[235px] bg-transparent pl-3 pr-2.5 py-2.5 text-xs sm:text-sm font-medium text-obsidian focus:outline-none cursor-pointer"
            >
              {quantityUnits.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>
          <FieldError id="quote-error-quantity" message={errors.quantity} />
        </div>

        {/* 4. Thickness (Pill-style options) */}
        <fieldset className="space-y-2">
          <legend className="block text-xs font-sans font-semibold uppercase tracking-wider text-obsidian">
            Thickness <span className="text-red-700">*</span>
          </legend>
          <div className="flex flex-wrap gap-2 pt-0.5">
            {thicknessOptions.map((opt) => {
              const isSelected = formData.thickness === opt.id;
              return (
                <label
                  key={opt.id}
                  htmlFor={`quote-field-thickness-${opt.id}`}
                  className={cn(
                    "inline-flex min-h-[40px] items-center gap-1.5 rounded-sm border px-3.5 py-2 text-xs sm:text-sm font-sans cursor-pointer transition-all select-none",
                    "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold",
                    isSelected
                      ? "bg-obsidian text-ivory border-obsidian font-semibold ring-1 ring-gold/60 shadow-xs"
                      : "bg-white text-obsidian border-stone/30 font-medium hover:border-gold/70"
                  )}
                >
                  <input
                    id={`quote-field-thickness-${opt.id}`}
                    type="radio"
                    name="thickness"
                    value={opt.id}
                    checked={isSelected}
                    onChange={() => onValueChange("thickness", opt.id)}
                    className="sr-only"
                  />
                  <span>{opt.label}</span>
                </label>
              );
            })}
          </div>
          {formData.thickness === "custom" && (
            <p className="text-xs text-stone-grey-text pt-0.5">
              You can note your custom thickness requirements in Size / format or the Step 3 message box.
            </p>
          )}
        </fieldset>

        {/* 5. Size / Format (Pill-style options + sliding Custom text field) */}
        <fieldset className="space-y-2">
          <legend className="block text-xs font-sans font-semibold uppercase tracking-wider text-obsidian">
            Size / format <span className="text-red-700">*</span>
          </legend>
          <div className="flex flex-wrap gap-2 pt-0.5">
            {sizeChoices.map((choice) => {
              const isSelected = formData.size === choice.id;
              return (
                <label
                  key={choice.id}
                  htmlFor={`quote-field-size-${choice.id}`}
                  className={cn(
                    "inline-flex min-h-[40px] items-center rounded-sm border px-3.5 py-2 text-xs sm:text-sm font-sans cursor-pointer transition-all select-none",
                    "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold",
                    isSelected
                      ? "bg-obsidian text-ivory border-obsidian font-semibold ring-1 ring-gold/60 shadow-xs"
                      : "bg-white text-obsidian border-stone/30 font-medium hover:border-gold/70"
                  )}
                >
                  <input
                    id={`quote-field-size-${choice.id}`}
                    type="radio"
                    name="size"
                    value={choice.id}
                    checked={isSelected}
                    onChange={() => onValueChange("size", choice.id)}
                    className="sr-only"
                  />
                  <span>{choice.label}</span>
                </label>
              );
            })}
          </div>

          {/* Sliding Custom Size Field */}
          <div
            className={cn(
              "grid transition-all duration-200 ease-out",
              formData.size === "custom"
                ? "grid-rows-[1fr] opacity-100 pt-2"
                : "grid-rows-[0fr] opacity-0 pointer-events-none"
            )}
            aria-hidden={formData.size !== "custom"}
          >
            <div className="overflow-hidden">
              <label
                htmlFor="quote-field-customSize"
                className="block text-xs font-sans font-semibold text-obsidian mb-1.5"
              >
                Specify custom dimensions <span className="text-red-700">*</span>
              </label>
              <input
                id="quote-field-customSize"
                name="customSize"
                type="text"
                tabIndex={formData.size === "custom" ? 0 : -1}
                value={formData.customSize}
                onChange={(e) => onValueChange("customSize", e.target.value)}
                placeholder="e.g. 600x600x30mm tiles or bespoke staircase treads"
                aria-invalid={Boolean(errors.customSize)}
                aria-describedby={
                  errors.customSize ? "quote-error-customSize" : undefined
                }
                className={cn(
                  "w-full rounded-xs border bg-white px-3.5 py-2.5 text-sm text-obsidian placeholder:text-stone-grey-text/60 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold",
                  errors.customSize ? "border-red-600" : "border-stone/30"
                )}
              />
              <FieldError
                id="quote-error-customSize"
                message={errors.customSize}
              />
            </div>
          </div>
        </fieldset>
      </section>

      {/* BLOCK 2: DELIVERY */}
      <section
        aria-labelledby="quote-block-delivery"
        className="rounded-xs border border-stone/20 bg-white/65 p-4 sm:p-5 space-y-5"
      >
        <div className="border-b border-stone/15 pb-2.5">
          <h3
            id="quote-block-delivery"
            className="text-xs font-sans font-bold uppercase tracking-wider text-obsidian"
          >
            Delivery
          </h3>
        </div>

        {/* 1. Delivery Terms Pills */}
        <fieldset className="space-y-2">
          <legend className="block text-xs font-sans font-semibold uppercase tracking-wider text-obsidian">
            Delivery terms <span className="text-red-700">*</span>
          </legend>
          <div className="flex flex-wrap gap-2 pt-0.5">
            {deliveryChoices.map((choice) => {
              const isSelected = formData.delivery === choice.id;
              return (
                <label
                  key={choice.id}
                  htmlFor={`quote-field-delivery-${choice.id}`}
                  className={cn(
                    "inline-flex min-h-[40px] items-center rounded-sm border px-3.5 py-2 text-xs sm:text-sm font-sans cursor-pointer transition-all select-none",
                    "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold",
                    isSelected
                      ? "bg-obsidian text-ivory border-obsidian font-semibold ring-1 ring-gold/60 shadow-xs"
                      : "bg-white text-obsidian border-stone/30 font-medium hover:border-gold/70"
                  )}
                >
                  <input
                    id={`quote-field-delivery-${choice.id}`}
                    type="radio"
                    name="delivery"
                    value={choice.id}
                    checked={isSelected}
                    onChange={() => onValueChange("delivery", choice.id)}
                    className="sr-only"
                  />
                  <span>{choice.label}</span>
                </label>
              );
            })}
          </div>
          {selectedDelivery?.description && (
            <p className="text-xs text-stone-grey-text pt-0.5">
              {selectedDelivery.description}
            </p>
          )}
        </fieldset>

        {/* 2. Destination (Country or Port) */}
        <div>
          <label
            htmlFor="quote-field-destination"
            className="block text-xs font-sans font-semibold uppercase tracking-wider text-obsidian mb-1.5"
          >
            Destination (country or port){" "}
            <span className="text-stone-grey-text font-normal normal-case">
              (Optional)
            </span>
          </label>
          <input
            id="quote-field-destination"
            name="destination"
            type="text"
            value={formData.destination}
            onChange={(e) => onValueChange("destination", e.target.value)}
            placeholder="e.g. Port of Rotterdam, Hamburg, or Jebel Ali"
            aria-invalid={Boolean(errors.destination)}
            aria-describedby={
              errors.destination ? "quote-error-destination" : undefined
            }
            className={cn(
              "w-full rounded-xs border bg-white px-3.5 py-2.5 text-sm text-obsidian placeholder:text-stone-grey-text/60 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold",
              errors.destination ? "border-red-600" : "border-stone/30"
            )}
          />
          <FieldError
            id="quote-error-destination"
            message={errors.destination}
          />
        </div>
      </section>
    </div>
  );
}
