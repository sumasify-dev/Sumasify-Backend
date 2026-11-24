import prisma from "../../config/prisma.js";

// Create a temporary product image upload record.
export async function createProductImageUpload({
  vendorId,
  storageKey,
  url,
  contentType,
  width,
  height,
  bytes,
}) {
  return prisma.productImageUpload.create({
    data: {
      vendorId,
      storageKey,
      url,
      contentType,
      width,
      height,
      bytes,
    },
  });
}

// Find uploaded images belonging to a specific vendor.
export async function findVendorProductImageUploads({
  vendorId,
  uploadIds,
}) {
  return prisma.productImageUpload.findMany({
    where: {
      id: {
        in: uploadIds,
      },
      vendorId,
    },
    orderBy: {
      createdAt: "asc",
    },
  });
}

// Delete temporary upload records after successful
// association with a product.
export async function deleteProductImageUploads({
  uploadIds,
  vendorId,
}) {
  return prisma.productImageUpload.deleteMany({
    where: {
      id: {
        in: uploadIds,
      },
      vendorId,
    },
  });
}