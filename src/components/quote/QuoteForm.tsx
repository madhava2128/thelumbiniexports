"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Loader2 } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { stones, type StoneItem } from "@/content/stones";
import {
  finishOptions,
  quantityUnits,
  thicknessOptions,
  sizeChoices,
  deliveryChoices,
} from "@/content/quote-options";
import {
  quoteSchema,
  quoteStep1Schema,
  quoteStep2Schema,
  type QuoteFormInput,
  type QuoteFormErrors,
} from "@/lib/quote-schema";
import { QuoteProgress, QUOTE_STEPS, type QuoteStep } from "./QuoteProgress";
import { QuoteStepRequirement } from "./QuoteStepRequirement";
import { QuoteStepDetails } from "./QuoteStepDetails";
import { QuoteStepReview } from "./QuoteStepReview";
import { QuoteConfirmation } from "./QuoteConfirmation";
import { QuoteErrorAlert } from "./QuoteErrorAlert";

export interface QuoteFormProps {
  initialValues?: Partial<QuoteFormInput>;
}

interface InitialFormConfig {
  formData: QuoteFormInput;
  preFilledFromStoneName: string | null;
}

function buildInitialConfig(
  initialValues?: Partial<QuoteFormInput>
): InitialFormConfig {
  const rawStone = initialValues?.stone?.trim().toLowerCase();
  const matchedStone = rawStone
    ? stones.find((s) => s.slug.toLowerCase() === rawStone)
    : undefined;

  const selectedStone = matchedStone || stones[0];
  const defaultStone = selectedStone?.slug || "tan-brown";

  // Finish: locked for Finish-category stones; validated against options for Colour stones
  let defaultFinish = finishOptions[0]?.label || "Polished";
  if (selectedStone?.category === "Finish") {
    defaultFinish = selectedStone.slug === "lapotra" ? "Lapotra" : "Flamed";
  } else if (initialValues?.finish) {
    const rawFinish = initialValues.finish.trim().toLowerCase();
    const matchedFinish = finishOptions.find(
      (f) =>
        f.label.toLowerCase() === rawFinish || f.id.toLowerCase() === rawFinish
    );
    if (matchedFinish) {
      defaultFinish = matchedFinish.label;
    }
  }

  // Quantity: accept positive finite numeric strings only
  let defaultQuantity = "";
  if (initialValues?.quantity) {
    const trimmedQty = initialValues.quantity.trim();
    const numQty = Number(trimmedQty);
    if (trimmedQty && !Number.isNaN(numQty) && Number.isFinite(numQty) && numQty > 0) {
      defaultQuantity = trimmedQty;
    }
  }

  const defaultUnit =
    initialValues?.unit &&
    quantityUnits.some((u) => u.id === initialValues.unit?.trim())
      ? initialValues.unit.trim()
      : quantityUnits[0]?.id || "sq_ft";

  const defaultThickness =
    initialValues?.thickness &&
    thicknessOptions.some((t) => t.id === initialValues.thickness?.trim())
      ? initialValues.thickness.trim()
      : thicknessOptions[1]?.id || "20mm";

  const defaultSize =
    initialValues?.size &&
    sizeChoices.some((s) => s.id === initialValues.size?.trim())
      ? initialValues.size.trim()
      : sizeChoices[0]?.id || "slabs";

  const defaultCustomSize =
    defaultSize === "custom" && initialValues?.customSize
      ? initialValues.customSize.trim().slice(0, 300)
      : "";

  const defaultDelivery =
    initialValues?.delivery &&
    deliveryChoices.some((d) => d.id === initialValues.delivery?.trim())
      ? initialValues.delivery.trim()
      : deliveryChoices[1]?.id || "fob";

  const defaultDestination = initialValues?.destination
    ? initialValues.destination.trim().slice(0, 150)
    : "";

  return {
    preFilledFromStoneName: matchedStone ? matchedStone.name : null,
    formData: {
      name: "",
      company: "",
      email: "",
      phone: "",
      country: "",
      stone: defaultStone,
      finish: defaultFinish,
      quantity: defaultQuantity,
      unit: defaultUnit,
      thickness: defaultThickness,
      size: defaultSize,
      customSize: defaultCustomSize,
      delivery: defaultDelivery,
      destination: defaultDestination,
      message: "",
      consent: false,
      website_hp: "",
      turnstileToken: "",
    },
  };
}

function parseStepFromHash(hash: string): QuoteStep {
  if (hash === "#step-2") return 2;
  if (hash === "#step-3") return 3;
  return 1;
}

function focusFieldElement(fieldName: string) {
  if (fieldName === "stone") {
    const stoneRadio =
      document.querySelector<HTMLElement>('input[name="stone"]:checked') ||
      document.querySelector<HTMLElement>('input[name="stone"]');
    stoneRadio?.focus();
    return;
  }

  if (fieldName === "thickness" || fieldName === "size" || fieldName === "delivery") {
    const radio =
      document.querySelector<HTMLElement>(`input[name="${fieldName}"]:checked`) ||
      document.querySelector<HTMLElement>(`input[name="${fieldName}"]`);
    radio?.focus();
    return;
  }

  const el = document.getElementById(`quote-field-${fieldName}`);
  el?.focus();
}

function extractFieldErrors(
  issues: { path: PropertyKey[]; message: string }[]
): QuoteFormErrors {
  const fieldErrors: QuoteFormErrors = {};
  for (const issue of issues) {
    const fieldName = issue.path[0] as keyof QuoteFormInput | undefined;
    if (fieldName && !fieldErrors[fieldName]) {
      fieldErrors[fieldName] = issue.message;
    }
  }
  return fieldErrors;
}

export function QuoteForm({ initialValues }: QuoteFormProps) {
  const [initialConfig] = useState<InitialFormConfig>(() =>
    buildInitialConfig(initialValues)
  );

  const [formData, setFormData] = useState<QuoteFormInput>(
    initialConfig.formData
  );
  const [currentStep, setCurrentStep] = useState<QuoteStep>(1);
  const [errors, setErrors] = useState<QuoteFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [stepAnnouncement, setStepAnnouncement] = useState("");

  const formCardRef = useRef<HTMLDivElement>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const errorAlertRef = useRef<HTMLDivElement>(null);
  const shouldFocusHeadingRef = useRef(false);
  const isSubmittingRef = useRef(false);

  // Refs synced for popstate handler
  const formDataRef = useRef(formData);
  const currentStepRef = useRef(currentStep);
  const isSuccessRef = useRef(isSuccess);

  useEffect(() => {
    formDataRef.current = formData;
  }, [formData]);

  useEffect(() => {
    currentStepRef.current = currentStep;
  }, [currentStep]);

  useEffect(() => {
    isSuccessRef.current = isSuccess;
  }, [isSuccess]);

  const announceAndFocusStep = (nextStep: QuoteStep) => {
    const meta = QUOTE_STEPS.find((s) => s.step === nextStep);
    if (meta) {
      setStepAnnouncement(`Step ${nextStep} of 3: ${meta.label}`);
    }
    shouldFocusHeadingRef.current = true;
    setCurrentStep(nextStep);
  };

  // Keep browser history synchronized without storing any form data externally
  const pushStepHistory = (targetStep: QuoteStep) => {
    if (typeof window === "undefined") return;
    const url = `${window.location.pathname}${window.location.search}#step-${targetStep}`;
    window.history.pushState({ step: targetStep }, "", url);
  };

  const replaceStepHistory = (targetStep: QuoteStep) => {
    if (typeof window === "undefined") return;
    const url = `${window.location.pathname}${window.location.search}#step-${targetStep}`;
    window.history.replaceState({ step: targetStep }, "", url);
  };

  // Initialize hash to #step-1 on load/refresh and handle Browser Back / Forward
  useEffect(() => {
    replaceStepHistory(1);

    const handlePopState = (event: PopStateEvent) => {
      if (isSuccessRef.current) return;

      const stateStep = event.state?.step;
      const requestedStep: QuoteStep =
        stateStep === 1 || stateStep === 2 || stateStep === 3
          ? stateStep
          : parseStepFromHash(window.location.hash);

      const activeStep = currentStepRef.current;
      if (requestedStep === activeStep) return;

      // Always allow moving backwards
      if (requestedStep < activeStep) {
        setErrors({});
        setSubmitError(null);
        announceAndFocusStep(requestedStep);
        return;
      }

      // Guard moving forward: verify prerequisite steps pass Zod validation
      const latestData = formDataRef.current;
      const step1Check = quoteStep1Schema.safeParse(latestData);
      if (!step1Check.success) {
        const fieldErrors = extractFieldErrors(step1Check.error.issues);
        setErrors(fieldErrors);
        replaceStepHistory(1);
        setCurrentStep(1);
        const firstField = Object.keys(fieldErrors)[0];
        if (firstField) {
          requestAnimationFrame(() => focusFieldElement(firstField));
        }
        return;
      }

      if (requestedStep === 3) {
        const step2Check = quoteStep2Schema.safeParse(latestData);
        if (!step2Check.success) {
          const fieldErrors = extractFieldErrors(step2Check.error.issues);
          setErrors(fieldErrors);
          replaceStepHistory(2);
          setCurrentStep(2);
          const firstField = Object.keys(fieldErrors)[0];
          if (firstField) {
            requestAnimationFrame(() => focusFieldElement(firstField));
          }
          return;
        }
      }

      setErrors({});
      announceAndFocusStep(requestedStep);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Move focus to the step heading after step transitions (never on initial load)
  useEffect(() => {
    if (!shouldFocusHeadingRef.current || isSuccess) return;
    shouldFocusHeadingRef.current = false;

    const raf = requestAnimationFrame(() => {
      stepHeadingRef.current?.focus({ preventScroll: true });

      const cardEl = formCardRef.current;
      if (cardEl) {
        const rect = cardEl.getBoundingClientRect();
        if (rect.top < 84 || rect.top > window.innerHeight * 0.6) {
          const prefersReduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
          ).matches;
          cardEl.scrollIntoView({
            behavior: prefersReduced ? "auto" : "smooth",
            block: "start",
          });
        }
      }
    });

    return () => cancelAnimationFrame(raf);
  }, [currentStep, isSuccess]);

  const clearFieldError = (field: keyof QuoteFormInput) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleStoneChange = (stone: StoneItem) => {
    const previousStone = stones.find((s) => s.slug === formData.stone);
    setFormData((prev) => {
      let nextFinish = prev.finish || finishOptions[0]?.label || "Polished";
      if (stone.category === "Finish") {
        nextFinish = stone.slug === "lapotra" ? "Lapotra" : "Flamed";
      } else if (previousStone?.category === "Finish") {
        nextFinish = finishOptions[0]?.label || "Polished";
      }
      return {
        ...prev,
        stone: stone.slug,
        finish: nextFinish,
      };
    });
    clearFieldError("stone");
  };

  const handleFieldChange = (field: keyof QuoteFormInput, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    clearFieldError(field);
    if (field === "size" && value !== "custom") {
      clearFieldError("customSize");
    }
  };

  const handleGoToStep = (targetStep: QuoteStep) => {
    if (targetStep === currentStep) return;
    setErrors({});
    setSubmitError(null);
    pushStepHistory(targetStep);
    announceAndFocusStep(targetStep);
  };

  const handleContinue = () => {
    setSubmitError(null);

    const schema = currentStep === 1 ? quoteStep1Schema : quoteStep2Schema;
    const validationResult = schema.safeParse(formData);

    if (!validationResult.success) {
      const fieldErrors = extractFieldErrors(validationResult.error.issues);
      setErrors(fieldErrors);
      const firstErrorField = Object.keys(fieldErrors)[0];
      if (firstErrorField) {
        focusFieldElement(firstErrorField);
      }
      return;
    }

    setErrors({});
    const nextStep: QuoteStep = currentStep === 1 ? 2 : 3;
    pushStepHistory(nextStep);
    announceAndFocusStep(nextStep);
  };

  const submitFinalRequest = async () => {
    if (isSubmittingRef.current) return;
    setSubmitError(null);

    const validationResult = quoteSchema.safeParse(formData);
    if (!validationResult.success) {
      const fieldErrors = extractFieldErrors(validationResult.error.issues);
      setErrors(fieldErrors);

      // If an earlier step somehow became invalid, return there cleanly
      const step1Result = quoteStep1Schema.safeParse(formData);
      if (!step1Result.success) {
        pushStepHistory(1);
        announceAndFocusStep(1);
      } else {
        const step2Result = quoteStep2Schema.safeParse(formData);
        if (!step2Result.success) {
          pushStepHistory(2);
          announceAndFocusStep(2);
        }
      }

      const firstErrorField = Object.keys(fieldErrors)[0];
      if (firstErrorField) {
        requestAnimationFrame(() => focusFieldElement(firstErrorField));
      }
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(validationResult.data),
      });

      const rawText = await response.text();
      let result: {
        success?: boolean;
        error?: string;
        fieldErrors?: Record<string, string[]>;
      } = {};
      if (rawText) {
        try {
          result = JSON.parse(rawText);
        } catch {
          result = {};
        }
      }

      if (!response.ok || !result.success) {
        const serverFieldErrors: QuoteFormErrors = {};
        if (result.fieldErrors) {
          for (const [key, errList] of Object.entries(result.fieldErrors)) {
            if (Array.isArray(errList) && errList.length > 0) {
              serverFieldErrors[key as keyof QuoteFormInput] = errList[0];
            }
          }
          setErrors(serverFieldErrors);
        }

        setSubmitError(
          result.error ||
            "We could not send your quote request right now. Please try again."
        );

        const step1Keys: (keyof QuoteFormInput)[] = [
          "stone",
          "finish",
          "quantity",
          "unit",
          "thickness",
          "size",
          "customSize",
          "delivery",
          "destination",
        ];
        const step2Keys: (keyof QuoteFormInput)[] = [
          "name",
          "company",
          "email",
          "phone",
          "country",
        ];
        const firstStep1Err = step1Keys.find((k) => serverFieldErrors[k]);
        const firstStep2Err = step2Keys.find((k) => serverFieldErrors[k]);

        if (firstStep1Err) {
          pushStepHistory(1);
          announceAndFocusStep(1);
          requestAnimationFrame(() => focusFieldElement(firstStep1Err));
        } else if (firstStep2Err) {
          pushStepHistory(2);
          announceAndFocusStep(2);
          requestAnimationFrame(() => focusFieldElement(firstStep2Err));
        } else {
          requestAnimationFrame(() => errorAlertRef.current?.focus());
        }
        return;
      }

      setIsSuccess(true);
      requestAnimationFrame(() => {
        const prefersReduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        formCardRef.current?.scrollIntoView({
          behavior: prefersReduced ? "auto" : "smooth",
          block: "start",
        });
      });
    } catch (err) {
      console.error("Quote submission error:", err);
      setSubmitError(
        "A network error occurred while sending your request. Your entered details have been preserved below."
      );
      requestAnimationFrame(() => errorAlertRef.current?.focus());
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentStep < 3) {
      handleContinue();
      return;
    }
    await submitFinalRequest();
  };

  if (isSuccess) {
    return (
      <div ref={formCardRef} className="scroll-mt-24 sm:scroll-mt-28">
        <QuoteConfirmation formData={formData} />
      </div>
    );
  }

  return (
    <div
      ref={formCardRef}
      className="scroll-mt-24 sm:scroll-mt-28 rounded-xs border border-stone/25 border-t-[3px] border-t-gold bg-ivory-surface p-5 sm:p-8 lg:p-10 shadow-xs"
    >
      {/* Screen-reader live region announcing step transitions */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {stepAnnouncement}
      </div>

      {/* Top Progress Indicator */}
      <QuoteProgress currentStep={currentStep} onStepSelect={handleGoToStep} />

      {/* Accessible Server / Submission Error Banner */}
      {submitError && (
        <QuoteErrorAlert message={submitError} alertRef={errorAlertRef} />
      )}

      <form onSubmit={handleFormSubmit} noValidate>
        {/* Anti-spam honeypot field (hidden from real users) */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="website_hp">Website (leave blank)</label>
          <input
            id="website_hp"
            name="website_hp"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={formData.website_hp}
            onChange={(e) => handleFieldChange("website_hp", e.target.value)}
          />
        </div>

        {/* Step Body */}
        {currentStep === 1 && (
          <QuoteStepRequirement
            formData={formData}
            errors={errors}
            preFilledFromStoneName={initialConfig.preFilledFromStoneName}
            headingRef={stepHeadingRef}
            onStoneChange={handleStoneChange}
            onValueChange={handleFieldChange}
          />
        )}

        {currentStep === 2 && (
          <QuoteStepDetails
            formData={formData}
            errors={errors}
            headingRef={stepHeadingRef}
            onValueChange={handleFieldChange}
          />
        )}

        {currentStep === 3 && (
          <QuoteStepReview
            formData={formData}
            errors={errors}
            headingRef={stepHeadingRef}
            onEditStep={handleGoToStep}
            onMessageChange={(val) => handleFieldChange("message", val)}
            onConsentChange={(checked) => {
              setFormData((prev) => ({ ...prev, consent: checked }));
              clearFieldError("consent");
            }}
          />
        )}

        {/* Navigation Action Bar (Sticky at bottom of form area on mobile, clear of WhatsApp FAB) */}
        <div className="sticky bottom-0 z-30 -mx-5 sm:static sm:mx-0 px-5 sm:px-0 pr-20 sm:pr-0 py-3.5 sm:py-0 mt-7 sm:mt-8 bg-ivory-surface/95 sm:bg-transparent backdrop-blur-sm sm:backdrop-blur-none border-t border-stone/20 sm:pt-6 shadow-[0_-4px_12px_rgba(37,40,39,0.06)] sm:shadow-none">
          <div className="flex items-center justify-between gap-3">
            {currentStep > 1 ? (
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => handleGoToStep((currentStep - 1) as QuoteStep)}
                disabled={isSubmitting}
                className="min-h-[48px] px-4 sm:px-6 shrink-0"
              >
                <ArrowLeft className="h-4 w-4 mr-1.5" aria-hidden="true" />
                <span>Back</span>
              </Button>
            ) : (
              <span className="text-xs font-sans text-stone-grey-text hidden sm:inline">
                Step 1 of 3
              </span>
            )}

            {currentStep < 3 ? (
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="min-h-[48px] flex-1 sm:flex-initial sm:min-w-[180px] px-6 shadow-sm"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4 ml-1.5" aria-hidden="true" />
              </Button>
            ) : (
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={isSubmitting}
                className="min-h-[48px] flex-1 sm:flex-initial sm:min-w-[200px] px-6 shadow-md"
              >
                {isSubmitting ? (
                  <>
                    <Loader2
                      className="h-4 w-4 mr-2 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Submitting Request...</span>
                  </>
                ) : (
                  <span>Submit Request</span>
                )}
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
