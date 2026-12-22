import { z } from "zod";

/**
 * Shared Zod Schema for Stone Quote RFQ requests.
 * Used for both client-side per-step/final validation and server-side route handler enforcement.
 */
const quoteBaseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters)")
    .max(100, "Name must be less than 100 characters"),

  company: z
    .string()
    .trim()
    .min(2, "Please enter your company or firm name")
    .max(120, "Company name must be less than 120 characters"),

  email: z
    .string()
    .trim()
    .min(1, "Please enter your email address")
    .max(160, "Email address is too long")
    .email("Please enter a valid email address"),

  phone: z
    .string()
    .trim()
    .max(30, "Phone number is too long")
    .optional()
    .or(z.literal("")),

  country: z
    .string()
    .trim()
    .min(2, "Please enter your destination country or location")
    .max(100, "Country name is too long"),

  stone: z
    .string()
    .trim()
    .min(1, "Please select a granite variety from our collection")
    .max(60, "Stone selection is invalid"),

  finish: z
    .string()
    .trim()
    .max(60, "Finish description is too long")
    .optional()
    .or(z.literal("")),

  quantity: z
    .string()
    .trim()
    .min(1, "Please enter required quantity")
    .max(30, "Quantity value is too long"),

  unit: z
    .string()
    .trim()
    .min(1, "Please select a quantity unit")
    .max(30, "Quantity unit is invalid"),

  thickness: z
    .string()
    .trim()
    .min(1, "Please select a thickness")
    .max(30, "Thickness selection is invalid"),

  size: z
    .string()
    .trim()
    .min(1, "Please select a size or format")
    .max(30, "Size selection is invalid"),

  customSize: z
    .string()
    .trim()
    .max(300, "Custom size description is too long")
    .optional()
    .or(z.literal("")),

  delivery: z
    .string()
    .trim()
    .min(1, "Please select a delivery shipment term")
    .max(30, "Delivery term is invalid"),

  destination: z
    .string()
    .trim()
    .max(150, "Destination is too long")
    .optional()
    .or(z.literal("")),

  message: z
    .string()
    .trim()
    .max(3000, "Message must be under 3000 characters")
    .optional()
    .or(z.literal("")),

  consent: z
    .boolean()
    .refine((val) => val === true, "You must agree to the Privacy Policy to submit an inquiry"),

  // Anti-spam honeypot (must remain empty for real humans)
  website_hp: z.string().optional().or(z.literal("")),

  // Optional Cloudflare Turnstile token
  turnstileToken: z.string().optional().or(z.literal("")),
});

const validatePositiveQuantity = (data: { quantity: string }) => {
  const num = Number(data.quantity);
  return Number.isFinite(num) && num > 0;
};

const validateCustomDimensions = (data: { size: string; customSize?: string }) => {
  if (data.size === "custom") {
    return Boolean(data.customSize && data.customSize.trim().length > 0);
  }
  return true;
};

export const quoteStep1Schema = quoteBaseSchema
  .pick({
    stone: true,
    finish: true,
    quantity: true,
    unit: true,
    thickness: true,
    size: true,
    customSize: true,
    delivery: true,
    destination: true,
  })
  .refine(validatePositiveQuantity, {
    message: "Please enter a valid quantity greater than 0",
    path: ["quantity"],
  })
  .refine(validateCustomDimensions, {
    message: "Please specify your custom dimensions or project cutting requirements",
    path: ["customSize"],
  });

export const quoteStep2Schema = quoteBaseSchema.pick({
  name: true,
  company: true,
  email: true,
  phone: true,
  country: true,
});

export const quoteStep3Schema = quoteBaseSchema.pick({
  message: true,
  consent: true,
  website_hp: true,
  turnstileToken: true,
});

export const quoteSchema = quoteBaseSchema
  .refine(validatePositiveQuantity, {
    message: "Please enter a valid quantity greater than 0",
    path: ["quantity"],
  })
  .refine(validateCustomDimensions, {
    message: "Please specify your custom dimensions or project cutting requirements",
    path: ["customSize"],
  });

export type QuoteFormValues = z.infer<typeof quoteSchema>;
export type QuoteFormInput = z.input<typeof quoteSchema>;
export type QuoteFormErrors = Partial<Record<keyof QuoteFormInput, string>>;
