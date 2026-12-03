import { asyncHandler } from "../../middleware/utils/asyncHandler.js";

import {
  getVendorOrders,
  getVendorOrderById,
  updateVendorOrderStatus,
} from "./vendor-order.service.js";

import {
  vendorOrderListQuerySchema,
  vendorOrderIdSchema,
  updateVendorOrderStatusSchema,
} from "./vendor-order.validation.js";


export const listVendorOrders = asyncHandler(async (req, res) => {
  const query = vendorOrderListQuerySchema.parse(req.query);

  const result = await getVendorOrders({
    userId: req.user.id,
    status: query.status,
    page: query.page,
    pageSize: query.pagesize,
  });

  res.status(200).json(result);
});


export const getVendorOrder = asyncHandler(async (req, res) => {
  const { groupid } = vendorOrderIdSchema.parse(req.params);

  const group = await getVendorOrderById({
    userId: req.user.id,
    groupId: groupid,
  });

  res.status(200).json({
    data: group,
  });
});


export const changeVendorOrderStatus = asyncHandler(async (req, res) => {
  const { groupid } = vendorOrderIdSchema.parse(req.params);

  const body = updateVendorOrderStatusSchema.parse(req.body);

  const updatedGroup = await updateVendorOrderStatus({
    userId: req.user.id,
    groupId: groupid,
    status: body.status,
    vendorNotes: body.vendornotes,
  });

  res.status(200).json({
    message: "Vendor order status updated successfully",
    data: updatedGroup,
  });
});