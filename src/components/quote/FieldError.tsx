"use client";

import React from "react";
import { AlertCircle } from "@/components/icons";

interface FieldErrorProps {
  id: string;
  message?: string;
}

/**
 * Accessible inline error notice pairing an AlertCircle icon with explanatory copy.
 */
export function FieldError({ id, message }: FieldErrorProps) {
  if (!message) return null;

  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-700 leading-snug"
    >
      <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}
