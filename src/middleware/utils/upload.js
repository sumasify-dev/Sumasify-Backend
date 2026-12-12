import multer from "multer";
import { AppError } from "./AppError.js";

// Supported image MIME types.
const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

// Configure Multer.
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (!allowedMimeTypes.includes(file.mimetype)) {
    return cb(
      new AppError(
        "Only JPEG, PNG, and WebP images are allowed",
        400,
        "unsupported_image_format",
      ),
    );
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // Maximum 5 MB
    files: 1,
  },
});

// Middleware for uploading one product image.
export const uploadProductImage = upload.single("image");