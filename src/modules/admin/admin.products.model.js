import prisma from "../../config/prisma.js";

export async function findAdminProducts({
  status,
  vendorid,
  categoryid,
  search,
  skip,
  take,
}) {
  const where = {
    ...(status && { status }),
    ...(vendorid && { vendorId: vendorid }),
    ...(categoryid && { categoryId: categoryid }),
    ...(search && {
      name: {
        contains: search,
        mode: "insensitive",
      },
    }),
  };

  return prisma.product.findMany({
    where,
    skip,
    take,
    orderBy: {
      createdAt: "desc",
    },
    include: {
      vendor: {
        select: {
          id: true,
          businessName: true,
          slug: true,
          status: true,
        },
      },
      category: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
      images: {
        orderBy: {
          position: "asc",
        },
      },
    },
  });
}

export async function countAdminProducts({
  status,
  vendorid,
  categoryid,
  search,
}) {
  return prisma.product.count({
    where: {
      ...(status && { status }),
      ...(vendorid && { vendorId: vendorid }),
      ...(categoryid && { categoryId: categoryid }),
      ...(search && {
        name: {
          contains: search,
          mode: "insensitive",
        },
      }),
    },
  });
}

export async function findAdminProductById(id, db = prisma) {
  return db.product.findUnique({
    where: { id },
    include: {
      vendor: {
        select: {
          id: true,
          businessName: true,
          slug: true,
          status: true,
        },
      },
      category: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
      images: {
        orderBy: {
          position: "asc",
        },
      },
    },
  });
}

export async function updateAdminProduct(id, data, db = prisma) {
  return db.product.update({
    where: { id },
    data,
  });
}

export async function createAdminAuditLog(data, db = prisma) {
  return db.adminAuditLog.create({
    data,
  });
}