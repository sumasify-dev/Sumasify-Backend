import { z } from "zod";

export const adminPaymentIdSchema = z.object({
  paymentid: z.uuid("A valid payment ID is required."),
});

export const updateAdminPaymentSchema = z
  .discriminatedUnion("decision", [
    z.object({
      decision: z.literal("VERIFIED"),
    }).strict(),

    z.object({
      decision: z
        .string()
        .transform((value) => value.toUpperCase())
        .pipe(z.literal("REJECTED")),
      rejectionreason: z.string().trim().min(1).max(500),
    }).strict(),
  ]);