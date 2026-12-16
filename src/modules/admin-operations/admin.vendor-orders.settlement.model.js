import prisma from "../../config/prisma.js";

export async function findVendorOrderGroupForSettlement(groupId, db = prisma) {
  return db.vendorOrderGroup.findUnique({
    where: { id: groupId },
    select: {
      id: true,
      fulfilmentStatus: true,
      settlementStatus: true,
      payoutAmount: true,
      settledAmount: true,
      settledAt: true,
    },
  });
}

export async function markVendorOrderGroupAsSettled(
  { groupId, settledAmount, settledAt },
  db
) {
  return db.vendorOrderGroup.updateMany({
    where: {
      id: groupId,
      fulfilmentStatus: {
        in: ["DELIVERED", "COMPLETED"],
      },
      settlementStatus: "ELIGIBLE_AFTER_DELIVERY",
    },
    data: {
      settlementStatus: "SETTLED",
      settledAmount,
      settledAt,
    },
  });
}

export async function findSettledVendorOrderGroup(groupId, db = prisma) {
  return db.vendorOrderGroup.findUnique({
    where: { id: groupId },
    select: {
      id: true,
      settlementStatus: true,
      settledAmount: true,
      settledAt: true,
    },
  });
}

export async function createVendorSettlementAuditLog(data, db) {
  return db.adminAuditLog.create({
    data,
  });
}