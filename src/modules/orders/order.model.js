import prisma from "../../config/prisma.js";

const orderInclude = {
  vendorOrderGroups: {
    orderBy: {
      groupNumber: "asc",
    },
    include: {
      vendor: {
        select: {
          id: true,
          businessName: true,
        },
      },
      orderItems: {
        orderBy: {
          createdAt: "asc",
        },
      },
    },
  },
};

export async function findOrdersByBuyerId({
  buyerId,
  status,
  skip,
  take,
}) {
  return prisma.order.findMany({
    where: {
      buyerId,
      ...(status ? { status } : {}),
    },
    include: orderInclude,
    orderBy: {
      createdAt: "desc",
    },
    skip,
    take,
  });
}

export async function findOrderById({ orderId }) {
  return prisma.order.findUnique({
    where: {
      id: orderId,
    },
    include: orderInclude,
  });
}

export async function countOrdersByBuyerId({ buyerId, status }) {
  return prisma.order.count({
    where: {
      buyerId,
      ...(status ? { status } : {}),
    },
  });
}

// Retrieve payment and vendor-group states for aggregate order transitions.
export async function findOrderPaymentAggregate(orderId, db = prisma) {
  return db.order.findUnique({
    where: {
      id: orderId,
    },
    select: {
      id: true,
      status: true,
      paymentStatus: true,
      payments: {
        select: {
          id: true,
          status: true,
        },
      },
      vendorOrderGroups: {
        select: {
          id: true,
          fulfilmentStatus: true,
        },
      },
    },
  });
}

// Update the parent order's payment and lifecycle states.
export async function updateOrderPaymentState(
  orderId,
  data,
  db = prisma
) {
  return db.order.update({
    where: {
      id: orderId,
    },
    data,
  });
}

// Activate vendor groups that are waiting for payment.
export async function activatePendingVendorOrderGroups(
  orderId,
  db = prisma
) {
  return db.vendorOrderGroup.updateMany({
    where: {
      orderId,
      fulfilmentStatus: "PENDING_PAYMENT",
    },
    data: {
      fulfilmentStatus: "NEW",
    },
  });
}