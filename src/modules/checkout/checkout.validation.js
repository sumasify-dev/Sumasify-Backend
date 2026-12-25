import { z } from "zod";

const deliveryPreferenceSchema = z.object({
  method: z.enum(["DELIVERY", "PICKUP"]),
  note: z.string().trim().max(500).optional(),
});

const deliveryPreferencesSchema = z
  .record(z.uuid(), deliveryPreferenceSchema)
  .refine(
    (preferences) => Object.keys(preferences).length > 0,
    "At least one vendor delivery preference is required.",
  );

export const checkoutPreviewSchema = z
  .object({
    addressId: z.uuid().optional(),
    deliveryPreferences: deliveryPreferencesSchema,
  })
  .superRefine((data, ctx) => {
    const requiresAddress = Object.values(
      data.deliveryPreferences,
    ).some((preference) => preference.method === "DELIVERY");

    if (requiresAddress && !data.addressId) {
      ctx.addIssue({
        code: "custom",
        path: ["addressId"],
        message: "A delivery address is required for delivery orders.",
      });
    }
  });

export const createCheckoutOrderSchema = checkoutPreviewSchema.extend({
  paymentMethod: z.literal("BANK_TRANSFER"),
});

export const idempotencyKeySchema = z
  .string()
  .trim()
  .min(8, "Idempotency-Key must contain at least 8 characters.")
  .max(128, "Idempotency-Key must not exceed 128 characters.");
