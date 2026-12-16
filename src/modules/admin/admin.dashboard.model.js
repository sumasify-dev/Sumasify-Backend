import prisma from "../../config/prisma.js";

export async function countPendingVendorApplications() {
  return prisma.vendorApplication.count({where: {status: "PENDING"}});
}

export async function countActiveProducts() {
  return prisma.product.count({where: {status: "ACTIVE"}});
}

export async function countPendingModerationProducts() {
  return prisma.product.count({where: {status: "PENDING"}});
}

export async function countOrdersPendingPaymentReview() {
  return prisma.order.count({where: {status: "PAYMENT_REVIEW"}});
}

export async function countOrdersInFulfilment() {
  return prisma.order.count({where: {status: "IN_FULFILMENT"}});
}

export async function countCompletedOrders() {
  return prisma.order.count({where: {status: "COMPLETED"}});
}

export async function countSubmittedPayments() {
  return prisma.payment.count({where: {status: "SUBMITTED"}});
}
