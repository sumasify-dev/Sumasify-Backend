import { z } from "zod";

export const listAdminUsersSchema = z.object({
  status: z
    .enum(["active", "suspended", "deactivated"])
    .transform((value) => value.toUpperCase())
    .optional(),

  role: z
    .enum(["buyer", "vendor", "admin"])
    .transform((value) => value.toUpperCase())
    .optional(),

  search: z.string().trim().min(1).max(100).optional(),

  page: z.coerce.number().int().min(1).default(1),

  pagesize: z.coerce.number().int().min(1).max(50).default(20),
});

export const adminUserIdSchema = z.object({
  userid: z.uuid("A valid user ID is required."),
});

export const updateAdminUserSchema = z
  .object({
    accountstatus: z
      .enum(["active", "suspended", "deactivated"])
      .transform((value) => value.toUpperCase()),
  })
  .strict();