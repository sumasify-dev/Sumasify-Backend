import { asyncHandler } from "../../middleware/utils/asyncHandler.js";
import {productImageUploadValidationSchema} from "./uploads.validation.js";
import {uploadProductImageService} from "./upload.service.js";

export const uploadProductImageController = asyncHandler(
  async (req, res) => {
    // Validate the uploaded file metadata.
    const file = productImageUploadValidationSchema.parse(req.file);

    // Upload the image using the authenticated user's ID.
    const result = await uploadProductImageService({
      userId: req.user.id,
      file: req.file,
    });

    return res.status(201).json(result);
  },
);