import {fileTypeFromBuffer} from "file-type";
import cloudinary from "../../config/cloudinary.js";
import {findVendorForProductOperations} from "../vendors/vendor-product.model.js";
import {createProductImageUpload} from "./upload.model.js";
import {AppError} from "../../middleware/utils/AppError.js";

// Supported image formats.
const allowedImageTypes = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

// Upload an image buffer to Cloudinary.
function uploadToCloudinary(buffer, vendorId) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `sumasify/product-images/${vendorId}`,
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve(result);
      },
    );

    stream.end(buffer);
  });
}

// Delete an uploaded image from Cloudinary.
async function deleteFromCloudinary(storageKey) {
  return cloudinary.uploader.destroy(storageKey, {
    resource_type: "image",
  });
}

// Upload a product image.
export async function uploadProductImageService({ userId, file }) {
  // 1. Confirm that the user has an approved, active vendor account.
  const vendor = await findVendorForProductOperations({ userId });

  if (!vendor || vendor.status !== "ACTIVE" || !vendor.approvedAt) {
    throw new AppError(
      "Your vendor account is not approved or active",
      403,
      "vendor_not_approved",
    );
  }

  // 2. Ensure a file was provided.
  if (!file || !file.buffer) {
    throw new AppError(
      "Please provide an image to upload",
      400,
      "image_required",
    );
  }

  // 3. Verify the actual file format using its binary signature.
  const detectedType = await fileTypeFromBuffer(file.buffer);

  if (
    !detectedType ||
    !Object.hasOwn(allowedImageTypes, detectedType.mime)
  ) {
    throw new AppError(
      "Only JPEG, PNG, and WebP images are allowed",
      400,
      "unsupported_image_format",
    );
  }

  // 4. Ensure the detected format matches the declared MIME type.
  if (file.mimetype !== detectedType.mime) {
    throw new AppError(
      "The uploaded image has an invalid content type",
      400,
      "invalid_image_content_type",
    );
  }

  // 5. Upload the verified image to Cloudinary.
  let cloudinaryResult;

  try {
    cloudinaryResult = await uploadToCloudinary(
      file.buffer,
      vendor.id,
    );
  } catch (error) {
    throw new AppError(
      "Image upload failed. Please try again",
      502,
      "cloudinary_upload_failed",
    );
  }

  // 6. Save the image metadata in PostgreSQL.
  try {
    const upload = await createProductImageUpload({
      vendorId: vendor.id,
      storageKey: cloudinaryResult.public_id,
      url: cloudinaryResult.secure_url,
      contentType: detectedType.mime,
      width: cloudinaryResult.width,
      height: cloudinaryResult.height,
      bytes: cloudinaryResult.bytes,
    });

    // 7. Return the upload information.
    return {
      data: {
        uploadid: upload.id,
        url: upload.url,
        storagekey: upload.storageKey,
        contenttype: upload.contentType,
        width: upload.width,
        height: upload.height,
        bytes: upload.bytes,
      },
    };
  } catch (error) {
    // 8. Remove the Cloudinary image if database persistence fails.
    try {
      await deleteFromCloudinary(cloudinaryResult.public_id);
    } catch (cleanupError) {
      // The image may require manual cleanup if deletion fails.
    }

    throw error;
  }
}