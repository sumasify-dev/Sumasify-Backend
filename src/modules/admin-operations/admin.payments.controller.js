import { asyncHandler } from "../../middleware/utils/asyncHandler.js";
import {
  adminPaymentIdSchema,
  updateAdminPaymentSchema,
} from "./admin.payments.validation.js";
import { verifyOrRejectPayment } from "./admin.payments.service.js";

export const updateAdminPayment = asyncHandler(async (req, res) => {
  // Validate request parameters.
  const { paymentid } = adminPaymentIdSchema.parse(req.params);

  // Validate request body.
  const { decision, rejectionreason } = updateAdminPaymentSchema.parse(req.body);

  const result = await verifyOrRejectPayment({
    paymentId: paymentid,
    adminUserId: req.user.id,
    decision,
    rejectionreason,
  });

  return res.status(200).json({
    success: true,
    message:
      decision === "VERIFIED"
        ? "Payment verified successfully."
        : "Payment rejected successfully.",
    data: {
      payment: {
        id: result.payment.id,
        status: result.payment.status,
        amount: result.payment.amount.toString(),
        bankreference: result.payment.bankReference,
        submittedat: result.payment.submittedAt,
        verifiedat: result.payment.verifiedAt,
      },
      order: {
        id: result.order.id,
        status: result.order.status,
        paymentstatus: result.order.paymentStatus,
      },
    },
  });
});