"use client";

import React from "react";
import { AlertCircle } from "@/components/icons";
import { siteConfig } from "@/content/site";

interface QuoteErrorAlertProps {
  message: string;
  alertRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Accessible error alert shown on any step when submission fails or the server rejects input.
 * Announces errors via `role="alert"` and `aria-live="assertive"`, preserving all user inputs.
 */
export function QuoteErrorAlert({ message, alertRef }: QuoteErrorAlertProps) {
  const whatsappNumber = (siteConfig.whatsApp || siteConfig.phone || "").replace(
    /[^0-9]/g,
    ""
  );
  const whatsappHref = whatsappNumber ? `https://wa.me/${whatsappNumber}` : undefined;

  return (
    <div
      ref={alertRef}
      tabIndex={-1}
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
      className="mb-6 p-4 rounded-xs border border-red-300 bg-red-50 text-red-900 text-sm space-y-2 focus:outline-none"
    >
      <div className="flex items-center gap-2 font-semibold">
        <AlertCircle className="h-4 w-4 text-red-700 shrink-0" aria-hidden="true" />
        <span>Could not send request</span>
      </div>
      <p className="leading-relaxed">{message}</p>
      <p className="text-xs text-red-800 leading-relaxed">
        You can also email{" "}
        <a
          href={`mailto:${siteConfig.email}`}
          className="font-semibold underline hover:text-red-950"
        >
          {siteConfig.email}
        </a>
        {whatsappHref ? (
          <>
            {" "}or{" "}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline hover:text-red-950"
            >
              message us on WhatsApp
            </a>
          </>
        ) : null}
        .
      </p>
    </div>
  );
}
