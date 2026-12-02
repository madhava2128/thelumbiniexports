import { stones } from "@/content/stones";
import {
  quantityUnits,
  thicknessOptions,
  sizeChoices,
  deliveryChoices,
} from "@/content/quote-options";
import { type QuoteFormInput } from "@/lib/quote-schema";

export interface QuoteSummaryView {
  stoneName: string;
  stoneCategory: string;
  finishLabel: string;
  quantityDisplay: string;
  thicknessLabel: string;
  sizeLabel: string;
  customSize: string;
  deliveryLabel: string;
  destination: string;
}

/**
 * Resolves human-readable labels for the quote summary and confirmation panels.
 */
export function getQuoteSummaryView(formData: QuoteFormInput): QuoteSummaryView {
  const stoneObj = stones.find((s) => s.slug === formData.stone);
  const unitObj = quantityUnits.find((u) => u.id === formData.unit);
  const thicknessObj = thicknessOptions.find((t) => t.id === formData.thickness);
  const sizeObj = sizeChoices.find((s) => s.id === formData.size);
  const deliveryObj = deliveryChoices.find((d) => d.id === formData.delivery);

  const finishLabel =
    stoneObj?.category === "Finish"
      ? stoneObj.slug === "lapotra"
        ? "Lapotra"
        : "Flamed"
      : formData.finish || "Polished";

  return {
    stoneName: stoneObj?.name || formData.stone,
    stoneCategory: stoneObj?.category || "Colour",
    finishLabel,
    quantityDisplay: `${formData.quantity} ${unitObj?.label || formData.unit}`.trim(),
    thicknessLabel: thicknessObj?.label || formData.thickness,
    sizeLabel: sizeObj?.label || formData.size,
    customSize: formData.size === "custom" ? (formData.customSize || "").trim() : "",
    deliveryLabel: deliveryObj?.label || formData.delivery,
    destination: (formData.destination || "").trim(),
  };
}
