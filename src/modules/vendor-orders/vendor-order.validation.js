import { z } from "zod";

const vendorOrderStatuses = [
  "pending_payment",
  "new",
  "confirmed",
  "ready",
  "out_for_delivery",
  "delivered",
  "completed",
  "cancelled",
];

const updatableVendorOrderStatuses = [
  "confirmed",
  "ready",
  "out_for_delivery",
  "delivered",
  "completed",
];

export const vendorOrderListQuerySchema = z.object({
  page: z.coerce
    .number()
    .int("Page must be a whole number")
    .min(1, "Page must be at least 1")
    .default(1),

  pagesize: z.coerce
    .number()
    .int("Page size must be a whole number")
    .min(1, "Page size must be at least 1")
    .max(50, "Page size cannot exceed 50")
    .default(20),

  status: z
    .enum(vendorOrderStatuses)
    .optional(),
});

export const vendorOrderIdSchema = z.object({
  groupid: z.string().uuid("Invalid vendor order group ID"),
});

export const updateVendorOrderStatusSchema = z.object({
  status: z.enum(updatableVendorOrderStatuses),

  vendornotes: z
    .string()
    .trim()
    .max(500, "Vendor notes cannot exceed 500 characters")
    .optional(),
});