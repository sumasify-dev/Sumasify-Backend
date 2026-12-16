import prisma from "../../config/prisma.js";

export async function findAdminOrders({
  status,
  paymentstatus,
  skip,
  take,
}) {
  return prisma.order.findMany({
    where: {
      ...(status && { status }),
      ...(paymentstatus && { paymentStatus: paymentstatus }),
    },
    skip,
    take,
    orderBy: {
      createdAt: "desc",
    },
    include: {
      buyer: {
        select: {
          id: true,
          fullName: true,
          email: true,
          phoneE164: true,
        },
      },

      vendorOrderGroups: {
        orderBy: {
          groupNumber: "asc",
        },
        include: {
          vendor: {
            select: {
              id: true,
              businessName: true,
              slug: true,
            },
          },

          orderItems: {
            select: {
              id: true,
              productId: true,
              productNameSnapshot: true,
              unitPriceAmount: true,
              quantity: true,
              lineTotalAmount: true,
              imageUrlSnapshot: true,
              vendorNameSnapshot: true,
            },
          },
        },
      },

      payments: {
        orderBy: {
          createdAt: "desc",
        },
        select: {
          id: true,
          method: true,
          status: true,
          amount: true,
          bankReference: true,
          submittedAt: true,
          verifiedAt: true,
          verifiedById: true,
          createdAt: true,
          updatedAt: true,
        },
      },
    },
  });
}

export async function countAdminOrders({
  status,
  paymentstatus,
}) {
  return prisma.order.count({
    where: {
      ...(status && { status }),
      ...(paymentstatus && { paymentStatus: paymentstatus }),
    },
  });
}