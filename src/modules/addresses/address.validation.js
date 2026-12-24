import { z } from "zod";

export const createAddressSchema = z.object({
  label: z.string().trim().max(50).optional(),

  recipientName: z.string().trim().min(2).max(100),

  phone: z.string().trim().min(7).max(20),

  areaCode: z.string().trim().max(30).optional(),

  addressLine: z.string().trim().min(5).max(255),

  instructions: z.string().trim().max(500).optional(),
});

export const updateAddressSchema = createAddressSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided.",
  });

export const addressIdSchema = z.object({
  addressid: z.uuid("A valid address ID is required."),
});