import prisma from "../../config/prisma.js";
import { AppError } from "../../middleware/utils/AppError.js";
import {
  findAdminProducts,
  countAdminProducts,
  findAdminProductById,
  updateAdminProduct,
  createAdminAuditLog,
} from "./admin.products.model.js";

export async function getAdminProducts({
  status,
  vendorid,
  categoryid,
  search,
  page,
  pagesize,
}) {
  const skip = (page - 1) * pagesize;

  const [products, total] = await Promise.all([
    findAdminProducts({
      status,
      vendorid,
      categoryid,
      search,
      skip,
      take: pagesize,
    }),
    countAdminProducts({
      status,
      vendorid,
      categoryid,
      search,
    }),
  ]);

  return {
    products,
    pagination: {
      page,
      pagesize,
      total,
      totalpages: Math.ceil(total / pagesize),
    },
  };
}

export async function getAdminProductById(productid) {
  const product = await findAdminProductById(productid);

  if (!product) {
    throw new AppError(
      "Product not found.",
      404,
      "PRODUCT_NOT_FOUND",
    );
  }

  return product;
}

function createAuditSnapshot(product, fields) {
  const snapshot = {};

  for (const field of fields) {
    const value = product[field];

    snapshot[field] =
      value && typeof value.toString === "function" &&
      field === "priceAmount"
        ? value.toString()
        : value;
  }

  return snapshot;
}

export async function updateAdminProductDetails({
  productid,
  adminUserId,
  updates,
}) {
  return prisma.$transaction(async (tx) => {
    const existingProduct = await findAdminProductById(productid, tx);

    if (!existingProduct) {
      throw new AppError(
        "Product not found.",
        404,
        "PRODUCT_NOT_FOUND",
      );
    }

    const updateData = {};

    if (updates.status !== undefined) {
      updateData.status = updates.status;
    }

    if (updates.isavailable !== undefined) {
      updateData.isAvailable = updates.isavailable;
    }

    if (updates.name !== undefined) {
      updateData.name = updates.name;
    }

    if (updates.description !== undefined) {
      updateData.description = updates.description;
    }

    if (updates.priceamount !== undefined) {
      updateData.priceAmount = updates.priceamount;
    }

    if (updates.categoryid !== undefined) {
      const category = await tx.category.findUnique({
        where: { id: updates.categoryid },
        select: { id: true },
      });

      if (!category) {
        throw new AppError(
          "Category not found.",
          404,
          "CATEGORY_NOT_FOUND",
        );
      }

      updateData.categoryId = updates.categoryid;
    }

    if (updates.stockonhand !== undefined) {
      if (updates.stockonhand < existingProduct.stockReserved) {
        throw new AppError(
          "Stock on hand cannot be lower than reserved stock.",
          400,
          "STOCK_BELOW_RESERVED",
        );
      }

      updateData.stockOnHand = updates.stockonhand;
    }

    const updatedProduct = await updateAdminProduct(
      productid,
      updateData,
      tx,
    );

    const changedFields = Object.keys(updateData);

    await createAdminAuditLog(
      {
        adminUserId,
        action: "ADMIN_PRODUCT_UPDATED",
        entityType: "PRODUCT",
        entityId: productid,
        before: createAuditSnapshot(existingProduct, changedFields),
        after: createAuditSnapshot(updatedProduct, changedFields),
      },
      tx,
    );

    return updatedProduct;
  });
}