import prisma from "../../config/prisma.js";
import { AppError } from "../../middleware/utils/AppError.js";

import {
  findAdminPaymentById,
  claimSubmittedPayment,
  findActiveStockReservations,
  releaseStockReservation,
  createAdminPaymentAuditLog,
} from "./admin.payments.model.js";

import { applyPaymentDecisionToOrder } from "../orders/order.service.js";

async function updatePaymentDecision({
  paymentId,
  adminUserId,
  decision,
  rejectionreason,
}) {
  return prisma.$transaction(async (tx) => {
    const payment = await findAdminPaymentById(paymentId, tx);

    if (!payment) {
      throw new AppError(
        "Payment not found",
        404,
        "PAYMENT_NOT_FOUND"
      );
    }

    if (payment.status !== "SUBMITTED") {
      throw new AppError(
        "This payment has already been processed",
        409,
        "INVALID_PAYMENT_STATE"
      );
    }

    const paymentUpdate =
      decision === "VERIFIED"
        ? {
            status: "VERIFIED",
            verifiedAt: new Date(),
            verifiedById: adminUserId,
          }
        : {
            status: "REJECTED",
          };

    // Prevent two admins from processing the same payment concurrently.
    const claimedPayment = await claimSubmittedPayment(
      paymentId,
      paymentUpdate,
      tx
    );

    if (claimedPayment.count === 0) {
      throw new AppError(
        "This payment has already been processed",
        409,
        "PAYMENT_ALREADY_PROCESSED"
      );
    }

    // Let the order service determine the aggregate order state.
    const orderState = await applyPaymentDecisionToOrder({
      orderId: payment.orderId,
      tx,
    });

    // Rejected payments release all active stock reservations.
    if (decision === "REJECTED") {
      const reservations = await findActiveStockReservations(
        payment.orderId,
        tx
      );

      for (const reservation of reservations) {
        await releaseStockReservation(reservation, tx);
      }
    }

    const updatedPayment = await findAdminPaymentById(
      paymentId,
      tx
    );

    await createAdminPaymentAuditLog(
      {
        adminUserId,
        action:
          decision === "VERIFIED"
            ? "PAYMENT_VERIFIED"
            : "PAYMENT_REJECTED",
        entityType: "PAYMENT",
        entityId: paymentId,
        before: {
          paymentStatus: payment.status,
          orderStatus: payment.order.status,
        },
        after: {
          paymentStatus: updatedPayment.status,
          orderStatus: orderState.status,
          ...(decision === "REJECTED"
            ? { rejectionReason: rejectionreason }
            : {}),
        },
      },
      tx
    );

    return {
      payment: updatedPayment,
      order: orderState,
    };
  });
}

export const verifyOrRejectPayment = updatePaymentDecision;