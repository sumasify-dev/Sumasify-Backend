import prisma from "../../config/prisma.js";
import { AppError } from "../../middleware/utils/AppError.js";

import {
  findVendorOrderGroupForSettlement,
  markVendorOrderGroupAsSettled,
  findSettledVendorOrderGroup,
  createVendorSettlementAuditLog,
} from "./admin.vendor-orders.settlement.model.js";

export async function settleVendorOrderGroup({ groupId, adminUserId }) {
  return prisma.$transaction(async (tx) => {
    const group = await findVendorOrderGroupForSettlement(groupId, tx);

    if (!group) {
      throw new AppError(
        "Vendor order group not found.",
        404,
        "VENDOR_ORDER_NOT_FOUND"
      );
    }

    if (group.settlementStatus === "SETTLED") {
      throw new AppError(
        "This vendor order group has already been settled.",
        409,
        "VENDOR_ORDER_ALREADY_SETTLED"
      );
    }

    const isEligibleForSettlement =
      ["DELIVERED", "COMPLETED"].includes(group.fulfilmentStatus) &&
      group.settlementStatus === "ELIGIBLE_AFTER_DELIVERY";

    if (!isEligibleForSettlement) {
      throw new AppError(
        "This vendor order group is not eligible for settlement.",
        409,
        "VENDOR_ORDER_NOT_ELIGIBLE_FOR_SETTLEMENT"
      );
    }

    const settledAt = new Date();
    const settledAmount = group.payoutAmount;

    const updateResult = await markVendorOrderGroupAsSettled(
      {
        groupId,
        settledAmount,
        settledAt,
      },
      tx
    );

    if (updateResult.count === 0) {
      throw new AppError(
        "This vendor order group is no longer eligible for settlement.",
        409,
        "VENDOR_ORDER_NOT_ELIGIBLE_FOR_SETTLEMENT"
      );
    }

    await createVendorSettlementAuditLog(
      {
        adminUserId,
        action: "VENDOR_ORDER_SETTLED",
        entityType: "VendorOrderGroup",
        entityId: groupId,
        before: {
          settlementStatus: group.settlementStatus,
          settledAmount: group.settledAmount?.toFixed(2) ?? null,
          settledAt: group.settledAt,
        },
        after: {
          settlementStatus: "SETTLED",
          settledAmount: settledAmount.toFixed(2),
          settledAt,
        },
      },
      tx
    );

    return findSettledVendorOrderGroup(groupId, tx);
  });
}