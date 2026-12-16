import prisma from "../../config/prisma.js";

export async function findAdminPaymentById(paymentId, db = prisma) {
  return db.payment.findUnique({
    where: {
      id: paymentId,
    },
    include: {
      order: {
        include: {
          vendorOrderGroups: true,
        },
      },
    },
  });
}

// Atomically claim a submitted payment for an admin decision.
export async function claimSubmittedPayment(
  paymentId,
  data,
  db
) {
  return db.payment.updateMany({
    where: {
      id: paymentId,
      status: "SUBMITTED",
    },
    data,
  });
}

export async function updateAdminPayment(paymentId, data, db = prisma) {
  return db.payment.update({
    where: {
      id: paymentId,
    },
    data,
  });
}

export async function updateAdminOrder(orderId, data, db = prisma) {
  return db.order.update({
    where: {
      id: orderId,
    },
    data,
  });
}

export async function updateVendorOrderGroups(orderId, data, db = prisma) {
  return db.vendorOrderGroup.updateMany({
    where: {
      orderId,
      fulfilmentStatus: "PENDING_PAYMENT",
    },
    data,
  });
}

export async function findActiveStockReservations(orderId, db = prisma) {
  return db.stockReservation.findMany({
    where: {
      orderId,
      releasedAt: null,
      committedAt: null,
    },
  });
}

export async function releaseStockReservation(reservation, db) {
  await db.product.update({
    where: {
      id: reservation.productId,
    },
    data: {
      stockReserved: {
        decrement: reservation.quantity,
      },
    },
  });

  return db.stockReservation.update({
    where: {
      id: reservation.id,
    },
    data: {
      releasedAt: new Date(),
    },
  });
}

export async function createAdminPaymentAuditLog(data, db) {
  return db.adminAuditLog.create({
    data,
  });
}