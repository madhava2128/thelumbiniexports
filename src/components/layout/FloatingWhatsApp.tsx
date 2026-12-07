import React from "react";
import { siteConfig } from "@/content/site";

export function FloatingWhatsApp() {
  const rawWhatsApp =
    process.env.NEXT_PUBLIC_WHATSAPP?.trim() || siteConfig.whatsApp;

  // Only render when a valid WhatsApp number is provided
  if (!rawWhatsApp || rawWhatsApp.includes("[WHATSAPP NUMBER]")) {
    return null;
  }

  const cleanNumber = rawWhatsApp.replace(/[^0-9]/g, "");
  if (!cleanNumber) return null;

  const prefilledMessage = encodeURIComponent(
    "Hello The Lumbini Exports, I would like to inquire about your natural stone and granite export services."
  );

  const whatsappUrl = `https://wa.me/${cleanNumber}?text=${prefilledMessage}`;

  return (
    <aside aria-label="Direct WhatsApp Contact" className="print:hidden">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 flex h-13 w-13 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl hover:bg-[#20BA5A] hover:scale-105 active:scale-95 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] group"
        aria-label="Chat with The Lumbini Exports on WhatsApp"
      >
        {/* Subtle pulsing background ring */}
        <span
          className="absolute inset-0 rounded-full bg-[#25D366]/40 animate-ping pointer-events-none opacity-40 group-hover:opacity-0"
          aria-hidden="true"
        />

        {/* WhatsApp SVG Icon */}
        <svg className="h-7 w-7 sm:h-8 sm:w-8 relative z-10" aria-hidden="true">
          <use href="/icons/sprite.svg#whatsapp-fab" />
        </svg>
      </a>
    </aside>
  );
}
