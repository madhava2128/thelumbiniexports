import React from "react";
import { Info } from "@/components/icons";

export interface CalloutProps {
  title?: string;
  children: React.ReactNode;
}

/**
 * Editorial callout note for verified technical granite specifications or buyer reminders.
 */
export function Callout({ title, children }: CalloutProps) {
  return (
    <div className="blog-callout">
      <div className="flex items-start gap-3">
        <Info className="h-5 w-5 text-gold shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1.5 min-w-0">
          {title && (
            <p className="font-sans text-xs font-semibold uppercase tracking-wider text-sage">
              {title}
            </p>
          )}
          <div className="text-base text-obsidian leading-relaxed">{children}</div>
        </div>
      </div>
    </div>
  );
}
