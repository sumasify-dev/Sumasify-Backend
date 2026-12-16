import { asyncHandler } from "../../middleware/utils/asyncHandler.js";
import {getAdminProducts,getAdminProductById,updateAdminProductDetails} from "./admin.products.service.js";
import {listAdminProductsSchema,adminProductIdSchema,updateAdminProductSchema} from "./admin.products.validation.js";

export const getProducts = asyncHandler(async (req, res) => {
  const query = listAdminProductsSchema.parse(req.query);

  const data = await getAdminProducts(query);

  return res.status(200).json({ data });
});

export const getProduct = asyncHandler(async (req, res) => {
  const { productid } = adminProductIdSchema.parse(req.params);

  const data = await getAdminProductById(productid);

  return res.status(200).json({ data });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const { productid } = adminProductIdSchema.parse(req.params);

  const updates = updateAdminProductSchema.parse(req.body);

  const data = await updateAdminProductDetails({
    productid,
    adminUserId: req.user.id,
    updates,
  });

  return res.status(200).json({ data });
});