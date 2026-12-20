import { z } from "zod";

export const listAdminOrdersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  pagesize: z.coerce.number().int().min(1).max(50).default(20),

  status: z
    .enum([
      "AWAITING_PAYMENT",
      "PAYMENT_REVIEW",
      "PAID",
      "IN_FULFILMENT",
      "COMPLETED",
      "PAYMENT_REJECTED",
      "CANCELLED",
      "EXPIRED",
    ])
    .optional(),

  paymentstatus: z
    .enum([
      "AWAITING_SUBMISSION",
      "SUBMITTED",
      "VERIFIED",
      "REJECTED",
      "EXPIRED",
      "CANCELLED",
    ])
    .optional(),
});