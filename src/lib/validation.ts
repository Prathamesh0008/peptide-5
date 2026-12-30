import { z } from "zod";

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Chandigarh",
  "Jammu and Kashmir",
  "Ladakh",
] as const;

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(5, "Enter a valid email address.")
  .max(180)
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address.");

export const indianPhoneSchema = z
  .string()
  .trim()
  .transform(normalizeIndianPhone)
  .refine(
    (val) => /^[6-9][0-9]{9}$/.test(val),
    "Enter a valid 10-digit Indian mobile number."
  );

export const indianPinSchema = z
  .string()
  .trim()
  .regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit Indian PIN code.");

export const addressSchema = z.object({
  fullName: z.string().trim().min(2, "Enter recipient full name.").max(120),
  email: emailSchema,
  phone: indianPhoneSchema,
  line1: z.string().trim().min(4, "Enter street / building address.").max(200),
  line2: z.string().trim().max(200).optional().default(""),
  city: z.string().trim().min(2, "Enter city.").max(80),
  state: z.string().trim().min(2, "Select state or UT.").max(80),
  pinCode: indianPinSchema,
  institution: z.string().trim().max(120).optional().default(""),
});

export const cartLineSchema = z.object({
  variantId: z.string().trim().min(1).max(120),
  qty: z.number().int().min(1).max(50),
});

export const checkoutSchema = z.object({
  idempotencyKey: z.string().trim().min(10).max(100),
  paymentMethod: z.enum(["demo_online", "cod"]),
  address: addressSchema,
  lines: z.array(cartLineSchema).min(1, "Your cart is empty.").max(40),
  notes: z.string().trim().max(500).optional().default(""),
  acknowledgeResearchUse: z
    .boolean()
    .refine((v) => v === true, "Confirm the demo research-use notice."),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(120),
  email: emailSchema,
  phone: indianPhoneSchema.optional().or(z.literal("")),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password.").max(128),
});

export const passwordResetRequestSchema = z.object({
  email: emailSchema,
});

export const passwordResetConfirmSchema = z.object({
  token: z.string().trim().min(16).max(200),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: indianPhoneSchema.optional().or(z.literal("")),
  institution: z.string().trim().max(120).optional().default(""),
});

export const contactEnquirySchema = z.object({
  type: z
    .enum(["contact", "callback", "batch_request", "newsletter", "restock"])
    .default("contact"),
  name: z.string().trim().max(120).optional().default(""),
  email: emailSchema,
  phone: z.string().trim().max(24).optional().default(""),
  subject: z.string().trim().max(160).optional().default(""),
  batchCode: z.string().trim().max(80).optional().default(""),
  variantId: z.string().trim().max(120).optional().default(""),
  message: z.string().trim().max(2000).optional().default(""),
  dedupeKey: z.string().trim().max(120).optional(),
});

export const adminProductUpdateSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(2).max(160),
  shortDescription: z.string().trim().min(4).max(320),
  description: z.string().trim().min(4).max(4000),
  categorySlug: z.string().trim().min(1).max(80),
  featured: z.boolean(),
  active: z.boolean(),
  batchCode: z.string().trim().max(80).nullable(),
});

export const adminVariantUpdateSchema = z.object({
  id: z.string().trim().min(1),
  label: z.string().trim().min(1).max(80),
  pricePaise: z.number().int().min(100).max(50000000),
  compareAtPaise: z.number().int().min(0).max(50000000).nullable(),
  stockQty: z.number().int().min(0).max(100000),
  lowStockThreshold: z.number().int().min(0).max(500),
  active: z.boolean(),
});

export const adminOrderStatusSchema = z.object({
  orderId: z.string().trim().min(1),
  fulfilmentStatus: z.enum([
    "placed",
    "confirmed",
    "packed",
    "dispatched",
    "delivered",
    "cancelled",
  ]),
  trackingRef: z.string().trim().max(120).optional().default(""),
  note: z.string().trim().max(300).optional().default(""),
});

export const adminDocumentSchema = z.object({
  productId: z.string().trim().min(1),
  batchCode: z.string().trim().min(3).max(60),
  status: z.enum(["available", "missing", "archived"]),
  purityDemoValue: z.string().trim().max(40).optional().default("99.1% (sample)"),
  issuedDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/),
  summary: z.string().trim().max(400).optional().default(""),
});

export const adminEnquiryUpdateSchema = z.object({
  id: z.string().trim().min(1),
  status: z.enum(["open", "in_review", "resolved"]),
});

export function getFirstZodError(err: z.ZodError): string {
  return err.issues[0]?.message ?? "Please check the entered fields.";
}
