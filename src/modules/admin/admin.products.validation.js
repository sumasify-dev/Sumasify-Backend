import { z } from "zod";

export const listAdminProductsSchema = z.object({
  status: z
    .enum(["draft", "pending", "active", "inactive", "archived"])
    .transform((value) => value.toUpperCase())
    .optional(),

  vendorid: z.uuid("A valid vendor ID is required.").optional(),

  categoryid: z.uuid("A valid category ID is required.").optional(),

  search: z.string().trim().min(1).max(100).optional(),

  page: z.coerce.number().int().min(1).default(1),

  pagesize: z.coerce.number().int().min(1).max(50).default(20),
});

export const adminProductIdSchema = z.object({
  productid: z.uuid("A valid product ID is required."),
});

export const updateAdminProductSchema = z
  .object({
    status: z
      .enum(["DRAFT", "PENDING", "ACTIVE", "INACTIVE", "ARCHIVED"])
      .optional(),

    isavailable: z.boolean().optional(),

    name: z.string().trim().min(1).max(150).optional(),

    description: z.string().trim().min(1).max(5000).optional(),

    priceamount: z.coerce.number().positive().finite().optional(),

    categoryid: z
      .uuid("A valid category ID is required.")
      .optional(),

    stockonhand: z.coerce.number().int().min(0).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one product field must be provided.",
  });