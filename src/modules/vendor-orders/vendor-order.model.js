import prisma from "../../config/prisma.js";


const vendorOrderInclude = {
  vendor: {
    select: {
      id: true,
      businessName: true,
    },
  },
  order: {
    select: {
      id: true,
      orderNumber: true,
      status: true,
      paymentStatus: true,
      deliveryAddressSnapshot: true,
      placedAt: true,
    },
  },
  orderItems: {
    orderBy: {
      createdAt: "asc",
    },
  },
};

export async function findVendorOrders({
  vendorId,
  status,
  skip,
  take,
}) {
  return prisma.vendorOrderGroup.findMany({
    where: {
      vendorId,
      ...(status && { fulfilmentStatus: status }),
    },
    include: vendorOrderInclude,
    orderBy: {
      createdAt: "desc",
    },
    skip,
    take,
  });
}

export async function countVendorOrders({
  vendorId,
  status,
}) {
  return prisma.vendorOrderGroup.count({
    where: {
      vendorId,
      ...(status && { fulfilmentStatus: status }),
    },
  });
}

export async function findVendorOrderById({
  groupId,
  vendorId,
}) {
  return prisma.vendorOrderGroup.findFirst({
    where: {
      id: groupId,
      vendorId,
    },
    include: vendorOrderInclude,
  });
}


export async function updateVendorOrderGroup({
  groupId,
  vendorId,
  currentStatus,
  data,
}) {
  const result = await prisma.vendorOrderGroup.updateMany({
    where: {
      id: groupId,
      vendorId,
      fulfilmentStatus: currentStatus,
    },
    data,
  });

  if (result.count === 0) {
    return null;
  }

  return prisma.vendorOrderGroup.findFirst({
    where: {
      id: groupId,
      vendorId,
    },
    include: vendorOrderInclude,
  });
}

export async function findVendorByUserId({ userId }) {
  return prisma.vendor.findUnique({
    where: {
      userId,
    },
    select: {
      id: true,
      userId: true,
      status: true,
      approvedAt: true,
    },
  });
}