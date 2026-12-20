import { asyncHandler } from "../../middleware/utils/asyncHandler.js";
import { AppError } from "../../middleware/utils/AppError.js";

import { settleVendorOrderGroup } from "./admin.vendor-orders.settlement.service.js";
import { settleVendorOrderGroupSchema } from "./admin.vendor-orders.settlement.validation.js";

export const settleVendorOrderGroupController = asyncHandler(
  async (req, res) => {
    const validation = settleVendorOrderGroupSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(
        "Validation failed.",
        400,
        "VALIDATION_ERROR",
        validation.error.flatten()
      );
    }

    const result = await settleVendorOrderGroup({
      groupId: req.params.groupid,
      adminUserId: req.user.id,
    });

    res.status(200).json({
      data: {
        id: result.id,
        settlementStatus: result.settlementStatus,
        settledAmount: result.settledAmount.toFixed(2),
        settledAt: result.settledAt,
      },
    });
  }
);