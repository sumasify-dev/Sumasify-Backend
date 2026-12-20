import { z } from "zod";

export const settleVendorOrderGroupSchema = z
  .object({
    status: z.literal("SETTLED"),
  })
  .strict();