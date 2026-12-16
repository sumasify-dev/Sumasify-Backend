
import {
  countPendingVendorApplications,
  countActiveProducts,
  countPendingModerationProducts,
  countOrdersPendingPaymentReview,
  countOrdersInFulfilment,
  countCompletedOrders,
  countSubmittedPayments,
} from "./admin.dashboard.model.js";

export async function getAdminDashboard() {
  const [
    pendingVendorApplications,
    activeProducts,
    pendingModerationProducts,
    pendingPaymentReviewOrders,
    ordersInFulfilment,
    completedOrders,
    submittedPayments,
  ] = await Promise.all([
    countPendingVendorApplications(),
    countActiveProducts(),
    countPendingModerationProducts(),
    countOrdersPendingPaymentReview(),
    countOrdersInFulfilment(),
    countCompletedOrders(),
    countSubmittedPayments(),
  ]);

  return {
    vendorapplications: {
      pending: pendingVendorApplications,
    },
    products: {
      active: activeProducts,
      pendingmoderation: pendingModerationProducts,
    },
    orders: {
      pendingpaymentreview: pendingPaymentReviewOrders,
      infulfilment: ordersInFulfilment,
      completed: completedOrders,
    },
    payments: {
      submitted: submittedPayments,
    },
  };
}
