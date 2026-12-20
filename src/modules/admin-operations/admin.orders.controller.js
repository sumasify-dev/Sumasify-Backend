import { asyncHandler } from "../../middleware/utils/asyncHandler.js";
import { listAdminOrdersSchema } from "./admin.orders.validation.js";
import { getAdminOrders } from "./admin.orders.service.js";

export const getOrders = asyncHandler(async (req, res) => {
  const query = listAdminOrdersSchema.parse(req.query);
  const result = await getAdminOrders(query);

  res.status(200).json({
    success: true,
    ...result,
  });
});