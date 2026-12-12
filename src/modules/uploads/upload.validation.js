import { z } from "zod";

// Validate the uploaded product image metadata.
export const productImageUploadValidationSchema = z.object({
  mimetype: z.enum(
    ["image/jpeg", "image/png", "image/webp"],
    {
      message: "Only JPEG, PNG, and WebP images are allowed",
    },
  ),

  size: z
    .number()
    .int()
    .positive()
    .max(5 * 1024 * 1024, "Image must not exceed 5 MB"),
});